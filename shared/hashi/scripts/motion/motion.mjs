// Hashi motion gate: the Hashi adapter of the prototype's motion recipe (kaizen-prototype/scripts/checks/motion.mjs).
// It replays a trace id against a Hashi story the way the recipe replays it against the prototype (fresh context,
// fonts, 900 ms settle, reveal, setup, 400 ms after reveal, rAF sampling, 32 ms, action), compares the two traces with
// pass/fail envelopes, and runs the frame-time, still and token checks. It only reads the prototype and the golden
// set; supplemental traces and their noise go to design-reference-v1-extra/motion.
//
// Usage (prints one PASS/FAIL line per check, exits 1 if any fails):
//   node motion.mjs source <id> [--repeats 3]                     record a supplemental trace from the prototype
//   node motion.mjs replay <id…> --static <sb> --out <dir>         replay Hashi stories, normal and reduced
//   node motion.mjs compare <id…> --out <dir>                      G/N: compare replays with the references
//   node motion.mjs frames <id…> --static <sb>                     F: rAF gaps at 1440 and 400, normal and reduced
//                                                                  (trace ids or manifest frameFixtures)
//   node motion.mjs still <id> --label <l> --static <sb> --out <dir>  V: settled crop vs the reference video
//   node motion.mjs probe --static <sb> [--before <sb>] [--stories <regex>]  token and computed-style probe
//
// Envelopes: 1.5 × the id's recorded repeat-capture noise (determinism.txt) per dimension, floored at 1 px position,
// 1 px size and 0.02 opacity. More than 5% unmatched reference samples fails. High-noise ids are judged on their settled
// frame at the floors plus their manifest probe, which replay runs on the settled Hashi page. An entry's `ignore`
// ({ normal?, reduced? } label lists) drops reference labels whose recorded selector tracked a different element.
import { execSync, spawnSync } from "child_process";
import * as fs from "fs";
import * as http from "http";
import * as os from "os";
import * as path from "path";
import { fileURLToPath } from "url";

import { frameFixtures, highNoise, traces } from "./manifest.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = execSync("npm root -g").toString().trim();
const { chromium } = await import(path.join(root, "playwright", "index.mjs"));

const home = os.homedir();
const golden = path.join(
	home,
	"Projects/kaizen-baselines/design-reference-v1/motion"
);
const extra = path.join(
	home,
	"Projects/kaizen-baselines/design-reference-v1-extra/motion"
);
const prototype = "http://localhost:5173/";
const viewport = { width: 1440, height: 900 };
const floors = { pos: 1, size: 1, opacity: 0.02 };
const noiseFactor = 1.5;
const gapMs = 33;
const unmatchedShare = 0.05;

const args = process.argv.slice(2);
const command = args[0];
const flag = (name, fallback) => {
	const at = args.indexOf(name);
	return at === -1 ? fallback : args[at + 1];
};
const positional = () => {
	const values = [];
	for (let i = 1; i < args.length; i++) {
		if (args[i].startsWith("--")) i++;
		else values.push(args[i]);
	}
	return values;
};

let status = 0;
const report = (verdict, line) => {
	console.log(`${verdict} ${line}`);
	if (verdict !== "PASS") status = 1;
};

// ---------------------------------------------------------------------------------------------------------------
// In-page sampler: the recipe's sampler, plus the computed `scale` (the press scale is not part of `transform`)

const sampler = `(({ track, ms }) => new Promise((resolve) => {
	const frames = [];
	const t0 = performance.now();
	const read = (el) => {
		const r = el.getBoundingClientRect();
		const cs = getComputedStyle(el);
		const sample = { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2), o: +(+cs.opacity).toFixed(3), tf: cs.transform };
		if (cs.scale && cs.scale !== "none") sample.s = cs.scale;
		if (el.closest("[data-orb]")) {
			if (cs.maskImage && cs.maskImage !== "none") sample.mask = cs.maskImage;
			if (cs.clipPath && cs.clipPath !== "none") sample.clip = cs.clipPath;
			if (el.tagName === "path") { sample.dash = cs.strokeDashoffset; sample.dasharray = cs.strokeDasharray; sample.pathLength = el.getAttribute("pathLength"); }
			if (cs.animationPlayState) sample.play = cs.animationPlayState;
		}
		if (el.matches("[data-orb]")) sample.state = el.getAttribute("data-state");
		return sample;
	};
	const query = window.__motionQuery;
	const tick = () => {
		const t = +(performance.now() - t0).toFixed(1);
		const frame = { t, els: {} };
		for (const [label, selector] of Object.entries(track)) {
			const el = selector.split(", ").map(query).find(Boolean);
			if (el) frame.els[label] = read(el);
		}
		frames.push(frame);
		if (performance.now() - t0 < ms) requestAnimationFrame(tick);
		else resolve(frames);
	};
	requestAnimationFrame(tick);
}))`;

// The recipe's selector resolver: Playwright-only pseudo-selectors (:nth, :text-is, :has-text, :text) by hand
const querySource = `window.__motionQuery = (selector) => {
	const nth = selector.match(/^(.*):nth\\((\\d+)\\)$/);
	if (nth) return document.querySelectorAll(nth[1])[+nth[2]] ?? null;
	const textIs = selector.match(/^(.*):text-is\\('([^']+)'\\)$/);
	if (textIs) return [...document.querySelectorAll(textIs[1])].find((el) => el.textContent.trim() === textIs[2]) ?? null;
	const hasText = selector.match(/^(.*):has-text\\('([^']+)'\\)(.*)$/);
	if (hasText) {
		const owner = [...document.querySelectorAll(hasText[1])].find((el) => el.textContent.includes(hasText[2]));
		if (!owner || !hasText[3]) return owner ?? null;
		if (hasText[3].startsWith(" + ")) return owner.nextElementSibling;
		return owner.querySelector(hasText[3].trim());
	}
	const text = selector.match(/^(.*):text\\('([^']+)'\\)$/);
	if (text) return [...document.querySelectorAll(text[1] + " *")].reverse().find((el) => el.children.length === 0 && el.textContent.includes(text[2])) ?? null;
	try { return document.querySelector(selector); } catch { return null; }
};`;

// Frame pacing only: rAF deltas over the window
const pacer = `((ms) => new Promise((resolve) => {
	const deltas = [];
	const t0 = performance.now();
	let last = t0;
	const tick = (now) => {
		deltas.push(+(now - last).toFixed(1));
		last = now;
		if (now - t0 < ms) requestAnimationFrame(tick);
		else resolve(deltas.slice(1));
	};
	requestAnimationFrame(tick);
}))`;

// ---------------------------------------------------------------------------------------------------------------
// Pages

function serve(dir) {
	const types = {
		".html": "text/html",
		".js": "text/javascript",
		".mjs": "text/javascript",
		".css": "text/css",
		".json": "application/json",
		".svg": "image/svg+xml",
		".woff2": "font/woff2",
		".woff": "font/woff",
		".png": "image/png",
	};
	const server = http.createServer((req, res) => {
		const file = path.join(
			dir,
			decodeURIComponent(new URL(req.url, "http://x").pathname).replace(
				/\/$/,
				"/index.html"
			)
		);
		if (
			!file.startsWith(dir) ||
			!fs.existsSync(file) ||
			fs.statSync(file).isDirectory()
		)
			return res.writeHead(404).end();
		res.writeHead(200, {
			"content-type": types[path.extname(file)] ?? "application/octet-stream",
		});
		fs.createReadStream(file).pipe(res);
	});
	return new Promise((resolve) =>
		server.listen(0, "127.0.0.1", () =>
			resolve({ server, url: `http://127.0.0.1:${server.address().port}/` })
		)
	);
}

const storyUrl = (base, story, brand = "kaizen", mode = "light") =>
	`${base}iframe.html?id=${story}&viewMode=story&globals=brand:${brand};mode:${mode}`;

async function openStory(page, base, recipe) {
	const brand = recipe.brand ?? "kaizen";
	await page.goto(storyUrl(base, recipe.story, brand));
	await page.waitForFunction(
		(b) => (document.documentElement.getAttribute("data-app") ?? "zenml") === b,
		brand
	);
	// The first child can be an empty mount point (the Toaster's region), so wait for a visible one
	await page.waitForSelector("#storybook-root * >> visible=true");
	await page.evaluate(() => document.fonts.ready);
	await page.waitForTimeout(900);
}

async function openPrototype(page, recipe) {
	await page.goto(`${prototype}?shot=1#${recipe.state}`);
	await page.reload();
	await page.evaluate(() => document.fonts.ready);
	if (recipe.ready) await recipe.ready(page);
	await page.waitForTimeout(900);
}

function context(page, track) {
	return {
		box: async (label) => {
			const box = await page.evaluate((selector) => {
				const el = selector.split(", ").map(window.__motionQuery).find(Boolean);
				if (!el) return null;
				const r = el.getBoundingClientRect();
				return { x: r.x, y: r.y, width: r.width, height: r.height };
			}, track[label]);
			if (!box) throw new Error(`no element for label ${label}`);
			return box;
		},
	};
}

// One trace in a fresh context, like the recipe's capture()
async function capture(
	browser,
	{ recipe, open, ms, reduced, size = viewport, rest = false, inspect }
) {
	// The recipe grants clipboard access, so copy flows behave the same on both sides
	const browserContext = await browser.newContext({
		viewport: size,
		reducedMotion: reduced ? "reduce" : "no-preference",
		permissions: ["clipboard-read", "clipboard-write"],
	});
	await browserContext.addInitScript(querySource);
	const page = await browserContext.newPage();
	const errors = [];
	page.on("pageerror", (e) => errors.push(String(e)));
	let frames = [];
	let deltas = null;
	let failure = null;
	let probe = null;
	try {
		await open(page, recipe);
		const ctx = context(page, recipe.track);
		const reveal = async () => {
			if (!recipe.reveal) return;
			const target = page.locator(recipe.reveal).first();
			if (!(await target.count())) return;
			await target.scrollIntoViewIfNeeded();
			await page.waitForTimeout(400);
		};
		await reveal();
		if (recipe.setup) await recipe.setup(page, ctx);
		await reveal();
		if (rest) {
			deltas = await page.evaluate(`${pacer}(${ms})`);
		} else {
			const pacing = page.evaluate(`${pacer}(${ms})`);
			const sampling = page.evaluate(
				`${sampler}(${JSON.stringify({ track: recipe.track, ms })})`
			);
			if (recipe.action) {
				await page.waitForTimeout(32);
				await recipe.action(page, ctx);
			}
			frames = await sampling;
			deltas = await pacing;
			if (inspect) probe = await inspect(page);
		}
	} catch (error) {
		failure = String(error).split("\n")[0];
	}
	await browserContext.close();
	return { errors, failure, frames, deltas, probe };
}

const traceFile = (dir, id, reduced, repeat) =>
	path.join(
		dir,
		`${id}${reduced ? "--reduced" : ""}${repeat ? `.r${repeat}` : ""}.json`
	);

// ---------------------------------------------------------------------------------------------------------------
// Comparison

// CSS loops never rest, so they never mark a transition's start
const loops = new Set(["orb.band", "orb.spin", "orb.core", "orb.blink"]);
const same = (a, b) =>
	a.x === b.x &&
	a.y === b.y &&
	a.w === b.w &&
	a.h === b.h &&
	a.o === b.o &&
	a.tf === b.tf &&
	a.mask === b.mask &&
	a.dash === b.dash &&
	a.clip === b.clip;

function firstChange(frames, only) {
	for (let i = 1; i < frames.length; i++) {
		const prev = frames[i - 1].els;
		const next = frames[i].els;
		const labels = (
			only ? [only] : [...new Set([...Object.keys(prev), ...Object.keys(next)])]
		).filter((l) => !loops.has(l));
		if (
			labels.some(
				(l) =>
					(prev[l] || next[l]) &&
					(!prev[l] || !next[l] || !same(prev[l], next[l]))
			)
		)
			return frames[i].t;
	}
	return null;
}

// Maps every replay box of a label into reference pixels, so the first boxes coincide
function alignBoxes(reference, replay, at = "first") {
	// "settled" anchors on the last box instead, for overlays whose first frame is an invisible placement pass
	const firstOf = (frames, label) =>
		(at === "settled" ? frames.toReversed() : frames).find((f) => f.els[label])
			?.els[label];
	const labels = new Set(reference.frames.flatMap((f) => Object.keys(f.els)));
	const maps = {};
	for (const label of labels) {
		const a = firstOf(reference.frames, label);
		const b = firstOf(replay.frames, label);
		if (a && b && b.w && b.h)
			maps[label] = { a, b, sx: a.w / b.w, sy: a.h / b.h };
	}
	return replay.frames.map((f) => ({
		t: f.t,
		els: Object.fromEntries(
			Object.entries(f.els).map(([label, el]) => {
				const m = maps[label];
				if (!m) return [label, el];
				return [
					label,
					{
						...el,
						x: m.a.x + (el.x - m.b.x) * m.sx,
						y: m.a.y + (el.y - m.b.y) * m.sy,
						w: el.w * m.sx,
						h: el.h * m.sy,
					},
				];
			})
		),
	}));
}

// The recipe's compare (each reference frame against replay frames within ±17 ms of the aligned time, keeping the
// closest candidate per dimension), returning the worst error per dimension
function trajectoryError(reference, replayFrames, alignBy) {
	const labels = [
		...new Set(reference.frames.flatMap((f) => Object.keys(f.els))),
	];
	const shiftFor = {};
	const global = (() => {
		const a = firstChange(reference.frames);
		const b = firstChange(replayFrames);
		return a !== null && b !== null ? b - a : 0;
	})();
	for (const label of labels) {
		if (alignBy !== "label" || loops.has(label)) shiftFor[label] = global;
		else {
			const a = firstChange(reference.frames, label);
			const b = firstChange(replayFrames, label);
			shiftFor[label] = a !== null && b !== null ? b - a : global;
		}
	}
	const worst = { pos: 0, size: 0, opacity: 0, at: "", unmatched: 0 };
	for (const frame of reference.frames) {
		for (const [label, el] of Object.entries(frame.els)) {
			const near = replayFrames
				.filter((f) => Math.abs(f.t - shiftFor[label] - frame.t) <= 17)
				.map((f) => f.els[label])
				.filter(Boolean);
			if (!near.length) {
				worst.unmatched++;
				continue;
			}
			const pos = Math.min(
				...near.map((o) => Math.max(Math.abs(el.x - o.x), Math.abs(el.y - o.y)))
			);
			const size = Math.min(
				...near.map((o) => Math.max(Math.abs(el.w - o.w), Math.abs(el.h - o.h)))
			);
			const opacity = Math.min(...near.map((o) => Math.abs(el.o - o.o)));
			if (pos > worst.pos) {
				worst.pos = pos;
				worst.at = `${label}@${frame.t}ms`;
			}
			worst.size = Math.max(worst.size, size);
			worst.opacity = Math.max(worst.opacity, opacity);
		}
	}
	return worst;
}

// The settled frame: each label's last sample on both sides
function settledError(reference, replayFrames) {
	const lastOf = (frames, label) =>
		[...frames].reverse().find((f) => f.els[label])?.els[label];
	const labels = [
		...new Set(reference.frames.flatMap((f) => Object.keys(f.els))),
	].filter((l) => !loops.has(l));
	const worst = { pos: 0, size: 0, opacity: 0, at: "", unmatched: 0 };
	for (const label of labels) {
		const a = lastOf(reference.frames, label);
		const b = lastOf(replayFrames, label);
		if (!a || !b) {
			worst.unmatched++;
			continue;
		}
		const pos = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
		if (pos > worst.pos) {
			worst.pos = pos;
			worst.at = `${label}@settled`;
		}
		worst.size = Math.max(worst.size, Math.abs(a.w - b.w), Math.abs(a.h - b.h));
		worst.opacity = Math.max(worst.opacity, Math.abs(a.o - b.o));
	}
	return worst;
}

// determinism.txt lines: "<file> pos Δ 8.6 px (…) size Δ 0.0 opacity Δ 0.000 …"
function readNoise() {
	const noise = {};
	for (const dir of [golden, extra]) {
		const file = path.join(dir, "determinism.txt");
		if (!fs.existsSync(file)) continue;
		for (const line of fs.readFileSync(file, "utf8").split("\n")) {
			const m = line.match(
				/^(\S+)\.json\s+pos Δ\s+([\d.]+) px .*?size Δ\s+([\d.]+)\s+opacity Δ ([\d.]+)/
			);
			if (m) noise[m[1]] = { pos: +m[2], size: +m[3], opacity: +m[4] };
		}
	}
	return noise;
}

const envelopeFor = (noise) => ({
	pos: Math.max(floors.pos, noiseFactor * noise.pos),
	size: Math.max(floors.size, noiseFactor * noise.size),
	opacity: Math.max(floors.opacity, noiseFactor * noise.opacity),
});

const referenceDir = (id) =>
	fs.existsSync(path.join(golden, `${id}.json`)) ? golden : extra;

// ---------------------------------------------------------------------------------------------------------------
// Commands

async function source(id) {
	const entry = traces[id];
	if (!entry?.source)
		throw new Error(`${id} has no source recipe in manifest.mjs`);
	if (fs.existsSync(path.join(golden, `${id}.json`)))
		throw new Error(`${id} is in the golden set, which is never rewritten`);
	const repeats = Number(flag("--repeats", "3"));
	fs.mkdirSync(path.join(extra, "repeats"), { recursive: true });
	const browser = await chromium.launch();
	const lines = [];
	for (const reduced of [false, true]) {
		const runs = [];
		for (let i = 0; i < repeats; i++) {
			const run = await capture(browser, {
				recipe: entry.source,
				open: openPrototype,
				ms: entry.ms,
				reduced,
			});
			const file =
				i === 0
					? traceFile(extra, id, reduced)
					: traceFile(path.join(extra, "repeats"), id, reduced, i);
			fs.writeFileSync(
				file,
				JSON.stringify({
					name: id,
					about: entry.about,
					state: entry.source.state,
					reduced,
					track: entry.source.track,
					errors: run.errors,
					failure: run.failure,
					frames: run.frames,
				})
			);
			runs.push(run);
			if (run.failure || run.errors.length)
				report(
					"FAIL",
					`source ${id}${reduced ? " reduced" : ""} run ${i + 1}: ${run.failure ?? run.errors[0]}`
				);
		}
		// Noise: the worst difference of any repeat from the first, by the same comparison the gate uses
		const reference = { frames: runs[0].frames };
		const noise = { pos: 0, size: 0, opacity: 0, at: "" };
		for (const run of runs.slice(1)) {
			const e = trajectoryError(reference, run.frames, entry.alignBy);
			if (e.pos >= noise.pos) {
				noise.pos = e.pos;
				noise.at = e.at;
			}
			noise.size = Math.max(noise.size, e.size);
			noise.opacity = Math.max(noise.opacity, e.opacity);
		}
		const name = `${id}${reduced ? "--reduced" : ""}.json`;
		lines.push(
			`${name.padEnd(34)} pos Δ ${noise.pos.toFixed(1).padStart(6)} px (${noise.at})  size Δ ${noise.size.toFixed(1).padStart(5)}  opacity Δ ${noise.opacity.toFixed(3)}  repeats ${repeats}  frames ${runs.map((r) => r.frames.length).join("/")}`
		);
		report(
			runs.every((r) => r.frames.length && !r.failure) ? "PASS" : "FAIL",
			`source ${name}: ${repeats} repeats, ${runs[0].frames.length} frames, noise pos ${noise.pos.toFixed(1)} size ${noise.size.toFixed(1)} opacity ${noise.opacity.toFixed(3)}`
		);
	}
	await browser.close();
	const file = path.join(extra, "determinism.txt");
	const kept = fs.existsSync(file)
		? fs
				.readFileSync(file, "utf8")
				.split("\n")
				.filter(
					(l) =>
						l &&
						!l.startsWith(`${id}.json `) &&
						!l.startsWith(`${id}--reduced.json `)
				)
		: [];
	fs.writeFileSync(file, [...kept, ...lines].sort().join("\n") + "\n");
}

async function replay(ids) {
	const out = path.resolve(flag("--out", ""));
	const dir = path.resolve(flag("--static", ""));
	if (!flag("--out") || !flag("--static"))
		throw new Error(
			"replay needs --static <storybook-static dir> and --out <dir>"
		);
	fs.mkdirSync(out, { recursive: true });
	const { server, url } = await serve(dir);
	const browser = await chromium.launch();
	for (const id of ids) {
		const entry = traces[id];
		if (!entry?.hashi) {
			report("FAIL", `replay ${id}: no Hashi recipe in manifest.mjs`);
			continue;
		}
		for (const reduced of [false, true]) {
			const run = await capture(browser, {
				recipe: entry.hashi,
				open: (page, recipe) => openStory(page, url, recipe),
				ms: entry.ms,
				reduced,
				inspect: entry.probe,
			});
			fs.writeFileSync(
				traceFile(out, id, reduced),
				JSON.stringify({
					name: id,
					story: entry.hashi.story,
					reduced,
					track: entry.hashi.track,
					errors: run.errors,
					failure: run.failure,
					frames: run.frames,
					probe: run.probe,
				})
			);
			const verdict =
				run.failure || run.errors.length || !run.frames.length
					? "FAIL"
					: "PASS";
			report(
				verdict,
				`replay ${id}${reduced ? "--reduced" : ""}: ${run.frames.length} frames${run.failure ? `, ${run.failure}` : ""}${run.errors.length ? `, page error ${run.errors[0]}` : ""}`
			);
		}
	}
	await browser.close();
	server.close();
}

function compare(ids) {
	const out = path.resolve(flag("--out", ""));
	if (!flag("--out")) throw new Error("compare needs --out <replay dir>");
	const noise = readNoise();
	for (const id of ids) {
		const entry = traces[id] ?? {};
		for (const reduced of [false, true]) {
			const name = `${id}${reduced ? "--reduced" : ""}`;
			const refFile = traceFile(referenceDir(id), id, reduced);
			const repFile = traceFile(out, id, reduced);
			if (!fs.existsSync(refFile)) {
				report("FAIL", `motion ${name}: no reference trace`);
				continue;
			}
			if (!fs.existsSync(repFile)) {
				report("FAIL", `motion ${name}: no replay trace`);
				continue;
			}
			if (!noise[name]) {
				report("FAIL", `motion ${name}: no recorded noise in determinism.txt`);
				continue;
			}
			const reference = JSON.parse(fs.readFileSync(refFile, "utf8"));
			const rep = JSON.parse(fs.readFileSync(repFile, "utf8"));
			// Labels whose reference selector tracked another element; the entry names why
			const ignored = new Set(
				entry.ignore?.[reduced ? "reduced" : "normal"] ?? []
			);
			for (const f of reference.frames)
				for (const label of ignored) delete f.els[label];
			const problems = [];
			if (rep.failure) problems.push(`replay failed: ${rep.failure}`);
			if (rep.errors?.length) problems.push(`page error: ${rep.errors[0]}`);
			const refLabels = [
				...new Set(reference.frames.flatMap((f) => Object.keys(f.els))),
			];
			const repLabels = new Set(rep.frames.flatMap((f) => Object.keys(f.els)));
			const empty = refLabels.filter((l) => !repLabels.has(l));
			if (empty.length) problems.push(`empty tracks: ${empty.join(", ")}`);
			const frames = entry.boxAlign
				? alignBoxes(reference, rep, entry.alignAt)
				: rep.frames;
			const settled = highNoise.has(name);
			const error = settled
				? settledError(reference, frames)
				: trajectoryError(reference, frames, entry.alignBy);
			const envelope = settled ? { ...floors } : envelopeFor(noise[name]);
			// A misaligned replay matches only part of the reference, so the envelope alone would judge a subset
			const samples = settled
				? refLabels.filter((l) => !loops.has(l)).length
				: reference.frames.reduce((n, f) => n + Object.keys(f.els).length, 0);
			const allowed = settled ? 0 : Math.floor(unmatchedShare * samples);
			if (error.unmatched > allowed)
				problems.push(
					`unmatched ${error.unmatched} of ${samples} > ${allowed}`
				);
			// The settled frame alone cannot see timing, so high-noise ids also need their element probe to pass
			if (settled) {
				if (typeof entry.probe !== "function")
					problems.push("high-noise id has no probe in manifest.mjs");
				else if (!Array.isArray(rep.probe))
					problems.push("replay has no probe result");
				else if (rep.probe.length)
					problems.push(`probe: ${rep.probe.slice(0, 5).join("; ")}`);
			}
			for (const dim of ["pos", "size", "opacity"])
				if (error[dim] > envelope[dim] + 1e-9)
					problems.push(
						`${dim} ${error[dim].toFixed(dim === "opacity" ? 3 : 1)} > ${envelope[dim].toFixed(dim === "opacity" ? 3 : 1)}`
					);
			const summary = `pos ${error.pos.toFixed(1)}/${envelope.pos.toFixed(1)} px${error.at ? ` (${error.at})` : ""}, size ${error.size.toFixed(1)}/${envelope.size.toFixed(1)}, opacity ${error.opacity.toFixed(3)}/${envelope.opacity.toFixed(3)}, ${settled ? "settled frame" : `${reference.frames.length} frames`}, unmatched ${error.unmatched}`;
			report(
				problems.length ? "FAIL" : "PASS",
				`motion ${name}: ${summary}${problems.length ? ` — ${problems.join("; ")}` : ""}`
			);
		}
	}
}

async function frames(ids) {
	const dir = path.resolve(flag("--static", ""));
	if (!flag("--static"))
		throw new Error("frames needs --static <storybook-static dir>");
	const { server, url } = await serve(dir);
	const browser = await chromium.launch();
	for (const id of ids) {
		const entry = traces[id] ?? frameFixtures[id];
		if (!entry?.hashi) {
			report("FAIL", `frames ${id}: no Hashi recipe in manifest.mjs`);
			continue;
		}
		for (const width of [1440, 400]) {
			for (const reduced of [false, true]) {
				const size = { width, height: 900 };
				const open = (page, recipe) => openStory(page, url, recipe);
				const rest = await capture(browser, {
					recipe: entry.hashi,
					open,
					ms: entry.ms,
					reduced,
					size,
					rest: true,
				});
				const run = await capture(browser, {
					recipe: entry.hashi,
					open,
					ms: entry.ms,
					reduced,
					size,
				});
				const label = `frames ${id} ${width}${reduced ? " reduced" : ""}`;
				if (run.failure || rest.failure || !run.deltas?.length) {
					report(
						"FAIL",
						`${label}: ${run.failure ?? rest.failure ?? "no frames"}`
					);
					continue;
				}
				const gaps = (d) => d.filter((v) => v > gapMs);
				const max = (d) => Math.max(...d).toFixed(1);
				const fresh = gaps(run.deltas).length - gaps(rest.deltas).length;
				report(
					fresh > 0 ? "FAIL" : "PASS",
					`${label}: max rAF gap ${max(run.deltas)} ms (rest ${max(rest.deltas)} ms), gaps over ${gapMs} ms ${gaps(run.deltas).length} vs rest ${gaps(rest.deltas).length}`
				);
			}
		}
	}
	await browser.close();
	server.close();
}

async function still(id) {
	const label = flag("--label");
	const dir = path.resolve(flag("--static", ""));
	const out = path.resolve(flag("--out", ""));
	if (!label || !flag("--static") || !flag("--out"))
		throw new Error("still needs --label, --static and --out");
	const video = path.join(golden, `${id}.webm`);
	const entry = traces[id];
	if (!fs.existsSync(video))
		return report(
			"FAIL",
			`still ${id}: no reference video (only golden traces have one)`
		);
	if (!entry?.hashi)
		return report("FAIL", `still ${id}: no Hashi recipe in manifest.mjs`);
	fs.mkdirSync(out, { recursive: true });
	const reference = JSON.parse(
		fs.readFileSync(path.join(golden, `${id}.json`), "utf8")
	);
	const box = [...reference.frames].reverse().find((f) => f.els[label])?.els[
		label
	];
	if (!box)
		return report(
			"FAIL",
			`still ${id}: label ${label} never sampled in the reference`
		);
	// The settled frame is the video's last; crop the label's settled box plus the 4 px pad the golden crops use
	const pad = 4;
	const crop = {
		x: Math.max(0, Math.round(box.x - pad)),
		y: Math.max(0, Math.round(box.y - pad)),
		w: Math.round(box.w + 2 * pad),
		h: Math.round(box.h + 2 * pad),
	};
	const refPng = path.join(out, `${id}.${label}.reference.png`);
	const ff = spawnSync(
		"ffmpeg",
		[
			"-y",
			"-v",
			"error",
			"-sseof",
			"-0.2",
			"-i",
			video,
			"-frames:v",
			"1",
			"-update",
			"1",
			"-vf",
			`crop=${crop.w}:${crop.h}:${crop.x}:${crop.y}`,
			refPng,
		],
		{ encoding: "utf8" }
	);
	if (ff.status !== 0)
		return report("FAIL", `still ${id}: ffmpeg ${ff.stderr.trim()}`);
	const { server, url } = await serve(dir);
	const browser = await chromium.launch();
	const page = await browser.newPage({ viewport });
	await page.addInitScript(querySource);
	await openStory(page, url, entry.hashi);
	const ctx = context(page, entry.hashi.track);
	if (entry.hashi.setup) await entry.hashi.setup(page, ctx);
	if (entry.hashi.action) await entry.hashi.action(page, ctx);
	await page.waitForTimeout(entry.ms);
	const b = await ctx.box(label);
	const repPng = path.join(out, `${id}.${label}.hashi.png`);
	await page.screenshot({
		path: repPng,
		clip: {
			x: b.x - pad,
			y: b.y - pad,
			width: b.width + 2 * pad,
			height: b.height + 2 * pad,
		},
	});
	await browser.close();
	server.close();
	const { getComparator } = await import(
		path.join(
			root,
			"playwright",
			"node_modules",
			"playwright-core",
			"lib",
			"server",
			"utils",
			"comparators.js"
		)
	);
	const result = getComparator("image/png")(
		fs.readFileSync(repPng),
		fs.readFileSync(refPng),
		{ threshold: 0.2, maxDiffPixelRatio: 0.005 }
	);
	if (result?.diff)
		fs.writeFileSync(path.join(out, `${id}.${label}.diff.png`), result.diff);
	report(
		result ? "FAIL" : "PASS",
		`still ${id} ${label}: ${result ? result.errorMessage.split("\n")[0] : "within 0.5 % at threshold 0.2"}`
	);
}

// The built stylesheet is minified (300ms → .3s, 0.22 → .22), and custom properties compute to their token text, so
// values compare after times become milliseconds and numbers lose their formatting
const normalize = (value) =>
	value
		.replace(
			/(-?\d*\.?\d+)(ms|s)\b/g,
			(_, n, unit) => `${+(unit === "s" ? n * 1000 : Number(n)).toFixed(3)}ms`
		)
		.replace(
			/(^|[\s(,])(-?\d*\.?\d+)(?=[\s),]|$)/g,
			(_, lead, n) => `${lead}${+n}`
		)
		.replace(/\s+/g, " ")
		.trim();

// Token probe: the CSS twins resolve to the JS values in every brand and mode, press scales are Kaizen-only, and every
// existing story computes the same transition, animation and scale values as the build it is compared with
async function probe() {
	const dir = path.resolve(flag("--static", ""));
	if (!flag("--static"))
		throw new Error("probe needs --static <storybook-static dir>");
	const motion = await import(path.resolve(here, "../../src/lib/motion.ts"));
	const pairs = [
		["zenml", "light"],
		["zenml", "dark"],
		["kitaru", "light"],
		["kitaru", "dark"],
		["kaizen", "light"],
	];
	const { server, url } = await serve(dir);
	const browser = await chromium.launch();
	const page = await browser.newPage({ viewport });
	const failures = [];
	let twinChecks = 0;
	for (const [brand, mode] of pairs) {
		await page.goto(
			storyUrl(url, "foundations-motion--press-feedback", brand, mode)
		);
		await page.waitForFunction(
			({ brand, mode }) =>
				(document.documentElement.getAttribute("data-app") ?? "zenml") ===
					brand &&
				document.documentElement.classList.contains("dark") ===
					(mode === "dark" && brand !== "kaizen"),
			{ brand, mode }
		);
		await page.waitForSelector("[data-slot='card']");
		const read = await page.evaluate(
			(names) => {
				const style = getComputedStyle(document.documentElement);
				const card = document.querySelector("[data-slot='card']");
				const at = getComputedStyle(card);
				return {
					vars: Object.fromEntries(
						names.map((n) => [n, style.getPropertyValue(n).trim()])
					),
					controlPress: getComputedStyle(
						document.querySelector("[data-slot='button']")
					)
						.getPropertyValue("--control-press")
						.trim(),
					cardPress: at.getPropertyValue("--card-press").trim(),
					cardTransition: `${at.transitionProperty} ${at.transitionDuration} ${at.transitionTimingFunction}`,
				};
			},
			motion.cssTwins.map(([n]) => n)
		);
		for (const [n, want] of motion.cssTwins) {
			twinChecks++;
			if (normalize(read.vars[n]) !== normalize(want))
				failures.push(`${brand}-${mode} ${n}: ${read.vars[n]} want ${want}`);
		}
		const kaizen = brand === "kaizen";
		const wantButton = kaizen ? String(motion.press.button) : "1";
		const wantCard = kaizen ? String(motion.press.card) : "1";
		if (normalize(read.controlPress) !== normalize(wantButton))
			failures.push(
				`${brand}-${mode} --control-press ${read.controlPress} want ${wantButton}`
			);
		if (normalize(read.cardPress) !== normalize(wantCard))
			failures.push(
				`${brand}-${mode} --card-press ${read.cardPress} want ${wantCard}`
			);
		const wantTransition = kaizen
			? `border-color, scale 0.15s ${motion.cubicBezier(motion.ease.settle)}`
			: "box-shadow, border-color 0.15s cubic-bezier(0.4, 0, 0.2, 1)";
		if (read.cardTransition !== wantTransition)
			failures.push(
				`${brand}-${mode} card transition "${read.cardTransition}" want "${wantTransition}"`
			);
		// A real press: the computed scale while the pointer is down
		for (const slot of ["button", "card"]) {
			const box = await page.locator(`[data-slot='${slot}']`).boundingBox();
			await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
			await page.mouse.down();
			await page.waitForTimeout(400);
			const scale = await page.evaluate(
				(s) =>
					getComputedStyle(document.querySelector(`[data-slot='${s}']`)).scale,
				slot
			);
			await page.mouse.move(2, 2);
			await page.mouse.up();
			await page.waitForTimeout(300);
			const want = kaizen
				? String(motion.press[slot])
				: slot === "button"
					? "1"
					: "none";
			if (scale.split(" ")[0] !== want)
				failures.push(
					`${brand}-${mode} pressed ${slot} scale ${scale} want ${want}`
				);
		}
	}
	report(
		failures.length ? "FAIL" : "PASS",
		`probe motion tokens: ${twinChecks} twin checks across ${pairs.length} brand/mode pairs, press button ${motion.press.button}/card ${motion.press.card} Kaizen-only${failures.length ? `\n${failures.slice(0, 20).join("\n")}` : ""}`
	);

	const before = flag("--before");
	if (before)
		await computedUnchanged(browser, url, path.resolve(before), pairs);
	await browser.close();
	server.close();
}

// Every element of every story that exists in both builds: transition, animation and scale computed at rest
async function computedUnchanged(browser, afterUrl, beforeDir, pairs) {
	const { server, url: beforeUrl } = await serve(beforeDir);
	const filter = new RegExp(flag("--stories", "."));
	const index = JSON.parse(
		fs.readFileSync(path.join(beforeDir, "index.json"), "utf8")
	);
	// OrgMark stories load a remote image, so image vs fallback depends on the network (the gate skips them too)
	const stories = Object.values(index.entries)
		.filter(
			(e) =>
				e.type === "story" &&
				filter.test(e.id) &&
				!e.id.startsWith("components-orgmark--")
		)
		.map((e) => e.id);
	const props = [
		"transitionProperty",
		"transitionDuration",
		"transitionTimingFunction",
		"transitionDelay",
		"animationName",
		"animationDuration",
		"animationTimingFunction",
		"animationDelay",
		"animationIterationCount",
		"scale",
	];
	const dump = async (page, base, id, brand, mode) => {
		await page.goto(storyUrl(base, id, brand, mode));
		await page.waitForFunction(
			(b) =>
				(document.documentElement.getAttribute("data-app") ?? "zenml") === b,
			brand
		);
		await page
			.waitForSelector("#storybook-root *", { timeout: 10000 })
			.catch(() => {});
		return page.evaluate((props) => {
			const out = [];
			for (const el of document.querySelectorAll(
				"#storybook-root *, body > [data-base-ui-portal] *, [data-sonner-toaster] *"
			)) {
				const cs = getComputedStyle(el);
				out.push(
					`${el.tagName.toLowerCase()}${el.getAttribute("data-slot") ? `[${el.getAttribute("data-slot")}]` : ""} ${props.map((p) => cs[p]).join(" | ")}`
				);
			}
			return out;
		}, props);
	};
	const jobs = stories.flatMap((id) =>
		pairs.map(([brand, mode]) => ({ id, brand, mode }))
	);
	const differences = [];
	let compared = 0;
	const workers = Number(flag("--workers", "6"));
	await Promise.all(
		Array.from({ length: workers }, async () => {
			const context = await browser.newContext({ viewport });
			const a = await context.newPage();
			const b = await context.newPage();
			while (jobs.length) {
				const { id, brand, mode } = jobs.shift();
				// A story that is still rendering (charts, measured layouts) can differ once; a real change differs twice
				let difference = null;
				for (let attempt = 0; attempt < 2; attempt++) {
					try {
						const [was, now] = await Promise.all([
							dump(a, beforeUrl, id, brand, mode),
							dump(b, afterUrl, id, brand, mode),
						]);
						const at = was.findIndex((line, i) => line !== now[i]);
						difference =
							was.length !== now.length
								? `${was.length} vs ${now.length} elements`
								: at !== -1
									? `${was[at]}  →  ${now[at]}`
									: null;
					} catch (error) {
						difference = String(error).split("\n")[0];
					}
					if (!difference) break;
				}
				compared++;
				if (difference)
					differences.push(`${id} ${brand}-${mode}: ${difference}`);
			}
			await context.close();
		})
	);
	server.close();
	report(
		differences.length ? "FAIL" : "PASS",
		`probe computed motion unchanged: ${compared} story/brand pairs (${stories.length} stories × ${pairs.length}), ${differences.length} differences${differences.length ? `\n${differences.slice(0, 20).join("\n")}` : ""}`
	);
}

// ---------------------------------------------------------------------------------------------------------------

const ids = positional();
if (command === "source") await source(ids[0]);
else if (command === "replay") await replay(ids);
else if (command === "compare") compare(ids);
else if (command === "frames") await frames(ids);
else if (command === "still") await still(ids[0]);
else if (command === "probe") await probe();
else {
	console.error(
		"usage: node motion.mjs source|replay|compare|frames|still|probe … (see the header)"
	);
	process.exit(2);
}
process.exit(status);
