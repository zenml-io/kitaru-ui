// Motion replay manifest: maps each prototype trace id to the Hashi story that reproduces it. A trace recorded in the
// golden set (design-reference-v1/motion) needs only a `hashi` recipe here; a behavior the golden set never recorded
// also carries a `source` recipe, which `motion.mjs source <id>` replays against the frozen prototype to record a
// supplemental trace (with repeats for its noise) into design-reference-v1-extra/motion.
//
// Recipe fields, shared by `source` and `hashi`:
//   state (source only)  the prototype hash state to load, as motion.mjs uses it
//   story (hashi only)   the Storybook story id, rendered under globals brand:kaizen unless `brand` says otherwise
//   track                label → selector, sampled on every frame; labels must match the reference trace
//   setup(page, ctx)     optional, runs before sampling (pointer placement, opening a fold)
//   action(page, ctx)    the real interaction; ctx.box(label) returns the label's box
// Entry fields:
//   ms                   sampling window, the same for both sides
//   alignBy              "start" (default: the whole trace lines up on its first change, as motion.mjs --compare
//                        does) or "label" (each label lines up on its own first change, for traces with several
//                        separately timed interactions)
//   boxAlign             map each Hashi label's first box onto the reference's, so a story whose fixture sits
//                        elsewhere or is a different size compares by trajectory (in reference pixels)
//   probe(page)          named element probe that replay runs on the settled Hashi page after sampling; returns [] or
//                        failure strings. Required for every id in highNoise: compare fails one without a passing probe

// Presses the label's center, holds, then releases away from it so nothing fires. Holding past the 150 ms feedback
// lets the press settle; the release then plays the return.
const hold = 250;
async function press(page, ctx, label) {
	const box = await ctx.box(label);
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await page.waitForTimeout(hold);
	await page.mouse.move(box.x + box.width + 24, box.y - 24);
	await page.mouse.up();
}

async function pressBoth(page, ctx) {
	await press(page, ctx, "button");
	await page.waitForTimeout(300);
	const card = await ctx.box("card");
	// Hovering first keeps the hover tint out of the press frames
	await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2);
	await page.waitForTimeout(300);
	await press(page, ctx, "card");
}

async function pointAtButton(page, ctx) {
	const box = await ctx.box("button");
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.waitForTimeout(300);
}

// Clicks the button with this exact accessible name, as the recipe's getByRole clicks do
const click = (name) => (page) =>
	page.getByRole("button", { name, exact: true }).click();

// Two presses, by default 120 ms apart, so the second lands while the first one's roll is still running
const twice =
	(name, gap = 120, reducedGap = gap) =>
	async (page) => {
		const reduce = await page.evaluate(
			() => matchMedia("(prefers-reduced-motion: reduce)").matches
		);
		await click(name)(page);
		await page.waitForTimeout(reduce ? reducedGap : gap);
		await click(name)(page);
	};

// The prototype takes longer from a click to its first changed frame than a light story fixture does. Waiting the
// difference (measured from each reference's first change, per mode) before clicking keeps the reference's
// pre-change frames inside the replay window; it moves no sample of the transition itself.
const after = (normal, reduced, act) => async (page, ctx) => {
	const reduce = await page.evaluate(
		() => matchMedia("(prefers-reduced-motion: reduce)").matches
	);
	await page.waitForTimeout(reduce ? reduced : normal);
	await act(page, ctx);
};

const stepDrawer = "section[aria-label^='Step ']";
const sessionDrawer = "section[aria-label^='Session ']";
const formTrack = {
	form: "main form",
	slot: "main > [data-slot='motion-presence']",
	grid: "main ul",
};

// Source timings (PanelSlot.tsx:27-29, SidePanel.tsx:37-38, kz-motion.css:172-173 and 230-236), written out here so
// the probe checks the live element against the prototype rather than against Hashi's own tokens
const settleCurve = "cubic-bezier(0.22, 1, 0.36, 1)";

// Plays the interaction once more on the settled story and records, for every element matching each selector, the
// animations it gets and its x offset per frame. The references of these traces stall the main thread right where a
// label starts, so their samples cannot show the timing; reading the live animation can.
async function recordLive(page, trigger, selectors) {
	return page.evaluate(
		async ([name, selectors]) => {
			const button = [...document.querySelectorAll("button")].find(
				(b) => (b.getAttribute("aria-label") ?? b.textContent.trim()) === name
			);
			if (!button) return null;
			const seen = new Map();
			const out = Object.fromEntries(
				Object.keys(selectors).map((k) => [k, { animations: [], xs: [] }])
			);
			const start = performance.now();
			button.click();
			for (let frame = 0; frame < 40; frame++) {
				await new Promise((r) => requestAnimationFrame(r));
				for (const [key, selector] of Object.entries(selectors)) {
					const el = document.querySelector(selector);
					if (!el) continue;
					const tf = el.style.transform;
					const x = /translateX\((-?[\d.]+)px\)/.exec(tf);
					out[key].xs.push({
						t: performance.now() - start,
						x: x ? Number(x[1]) : 0,
					});
					for (const a of el.getAnimations()) {
						if (seen.has(a)) continue;
						const timing = a.effect.getTiming();
						const frames = a.effect.getKeyframes();
						const record = {
							css: a.constructor.name === "CSSAnimation",
							duration: timing.duration,
							easing:
								timing.easing === "linear" ? frames[0].easing : timing.easing,
							from: { o: frames[0].opacity, tf: frames[0].transform },
							to: {
								o: frames.at(-1).opacity,
								tf: frames.at(-1).transform,
							},
						};
						seen.set(a, record);
						out[key].animations.push(record);
					}
				}
			}
			return out;
		},
		[trigger, selectors]
	);
}

// expect: per selector key, the one animation it must get (or null for none) and the x offset it moves through
const liveProbe =
	({ reset, trigger, selectors, expect }) =>
	async (page) => {
		const reduced = await page.evaluate(
			() => matchMedia("(prefers-reduced-motion: reduce)").matches
		);
		if (reset) {
			await click(reset)(page);
			await page.waitForTimeout(700);
		}
		const live = await recordLive(page, trigger, selectors);
		if (!live) return [`no button ${trigger}`];
		const failures = [];
		for (const [key, want] of Object.entries(expect(reduced))) {
			const { animations, xs } = live[key];
			if (!want.animation) {
				if (animations.length)
					failures.push(
						`${key}: animates ${animations[0].duration} ms, want none`
					);
			} else {
				const a = animations[0];
				const w = want.animation;
				if (!a) failures.push(`${key}: no animation`);
				else {
					if (animations.length > 1)
						failures.push(`${key}: ${animations.length} animations, want 1`);
					if (a.css !== w.css)
						failures.push(`${key}: ${a.css ? "CSS" : "WAAPI"} animation`);
					if (a.duration !== w.duration)
						failures.push(`${key}: ${a.duration} ms, want ${w.duration}`);
					if (a.easing !== settleCurve)
						failures.push(`${key}: easing ${a.easing}`);
					for (const end of ["from", "to"])
						for (const [k, v] of Object.entries(w[end] ?? {}))
							if (String(a[end][k]) !== v)
								failures.push(`${key}: ${end} ${k} ${a[end][k]}, want ${v}`);
				}
			}
			if (want.x) {
				// x runs on the main thread, so its timing shows in the frames: the offset it starts from and when it
				// reaches its end, within a frame of the duration (or at once under reduced motion)
				const { from, to, ms } = want.x;
				if (!xs.length) failures.push(`${key}: never rendered`);
				else {
					if (xs[0].x !== from && from !== to)
						failures.push(`${key}: x starts at ${xs[0].x}, want ${from}`);
					// An exit is removed as it lands, so its last frame, within the 1 px floor, marks the end
					const last = xs.at(-1);
					const reached =
						xs.find((s) => s.x === to) ??
						(Math.abs(last.x - to) <= 1 ? last : undefined);
					if (!reached) failures.push(`${key}: x never reaches ${to}`);
					else if (Math.abs(reached.t - ms) > 34)
						failures.push(
							`${key}: x reaches ${to} at ${Math.round(reached.t)} ms, want ${ms}`
						);
				}
			}
		}
		return failures;
	};

const fadeIn = (duration) => ({
	css: false,
	duration,
	from: { o: "0" },
	to: { o: "1" },
});
const fadeOut = (duration) => ({
	css: false,
	duration,
	from: { o: "1" },
	to: { o: "0" },
});

// Shared-element fixtures (Components/SharedElement): the morph and highlight traces at the chat's geometry
const sharedElementClick = async (page, ctx, label) => {
	const box = await ctx.box(label);
	await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

// The second press lands on the highlight's first move toward row A, not on a fixed delay: the prototype starts that
// glide after a variable render cost, and a fixed delay would retarget it at a different point of its flight each run
const sharedElementRetarget = (glide) => async (page, ctx) => {
	const from = await ctx.box("glide");
	await sharedElementClick(page, ctx, "rowA");
	await page
		.waitForFunction(
			({ glide, y }) => {
				const element = window.__motionQuery(glide);
				return element && Math.abs(element.getBoundingClientRect().y - y) > 0.5;
			},
			{ glide, y: from.y },
			{ polling: "raf", timeout: 1000 }
		)
		.catch(() => {
			// At phone width the open drawer covers the list, so the highlight never moves; press row B anyway
		});
	await sharedElementClick(page, ctx, "rowB");
};

// The prototype stalls its main thread about 50 ms between the first and second press of motion-retarget, so its
// trajectory is judged on the settled frame plus this probe. It replays the retarget on the live highlight and asserts
// the source's numbers with that stall removed: under motion an overshoot of 5.9 px past row B peaking 222 ms and
// settling (within 0.25 px) 489 ms after the first move, rising without a restart; under reduced motion two jumps and
// nothing between; at rest the highlight fills row B with no transform
const sharedElementRetargetProbe = async (page) =>
	page.evaluate(async () => {
		const failures = [];
		const frame = () =>
			new Promise((resolve) => requestAnimationFrame(resolve));
		const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
		const rows = document.querySelectorAll("[data-trace='row']");
		const glide = () =>
			document.querySelector(
				"button[aria-current] > [data-slot='shared-element']"
			);
		const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
		rows[2].click();
		await wait(1200);
		const from = glide().getBoundingClientRect().y;
		rows[3].click();
		while (Math.abs(glide().getBoundingClientRect().y - from) <= 0.5)
			await frame();
		const start = performance.now();
		rows[5].click();
		const samples = [];
		while (performance.now() - start < 900) {
			samples.push([
				performance.now() - start,
				glide().getBoundingClientRect().y,
			]);
			await frame();
		}
		const row = rows[5].getBoundingClientRect();
		const box = glide().getBoundingClientRect();
		if (
			box.x !== row.x ||
			box.y !== row.y ||
			box.width !== row.width ||
			box.height !== row.height
		)
			failures.push(
				`highlight rests at ${box.x},${box.y} ${box.width}x${box.height}, row at ${row.x},${row.y} ${row.width}x${row.height}`
			);
		if (getComputedStyle(glide()).transform !== "none")
			failures.push(
				`highlight rests at ${getComputedStyle(glide()).transform}`
			);
		const end = row.y;
		if (reduced) {
			const between = samples.filter(
				([, y]) =>
					Math.abs(y - end) > 0.5 &&
					y > from + 0.5 &&
					y < end - 0.5 &&
					Math.abs(y - rows[3].getBoundingClientRect().y) > 0.5
			);
			if (between.length)
				failures.push(`reduced highlight passed through ${between[0][1]}`);
			return failures;
		}
		let peak = samples[0];
		for (const sample of samples) if (sample[1] > peak[1]) peak = sample;
		for (let i = 1; i < samples.length && samples[i][0] <= peak[0]; i++)
			if (samples[i][1] < samples[i - 1][1] - 0.5)
				failures.push(
					`highlight turned back at ${samples[i][0].toFixed(0)} ms`
				);
		const settle =
			samples.filter(([, y]) => Math.abs(y - end) > 0.25).pop()?.[0] ?? 0;
		if (Math.abs(peak[1] - end - 5.9) > 1)
			failures.push(`overshoot ${(peak[1] - end).toFixed(2)} px, source 5.9`);
		if (Math.abs(peak[0] - 222) > 34)
			failures.push(`peak at ${peak[0].toFixed(0)} ms, source 222`);
		if (Math.abs(settle - 489) > 50)
			failures.push(`settled at ${settle.toFixed(0)} ms, source 489`);
		return failures;
	});

// verdict-answer and step-drawer-open--reduced sample a fast curve a few ms apart from the reference within a frame, so
// the ±17 ms compare lands on a steep part of it; they are judged on the settled frame plus this probe. It resets the
// story, replays the press on the live element and checks every frame against the source curve, read on the frame's
// own timestamp (the clock the animation runs on), allowing one 60 Hz frame either way:
//   answer  the reply grows from Save's box on spring.settle (170/26) starting the first frame after the press, its
//           children fade in .18 easeOut after .14; reduced, it fades in .15 linear and never moves
//   drawer  the slot fades in .18 on ease.settle from the first frame, sliding 24 px left (reduced: no visible slide), while
//           the composer has already reflowed to its narrow box on that first frame
const sharedElementTimingProbe = (kind) => async (page) =>
	page.evaluate(async (kind) => {
		const failures = [];
		const frame = () =>
			new Promise((resolve) => requestAnimationFrame(resolve));
		const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const bezier = (x1, y1, x2, y2) => (x) => {
			if (x <= 0) return 0;
			if (x >= 1) return 1;
			const at = (a, b, t) =>
				3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
			let lo = 0;
			let hi = 1;
			for (let i = 0; i < 40; i++) {
				const mid = (lo + hi) / 2;
				if (at(x1, x2, mid) < x) lo = mid;
				else hi = mid;
			}
			return at(y1, y2, (lo + hi) / 2);
		};
		const omega = Math.sqrt(170);
		const settleSpring = (ms) =>
			ms <= 0
				? 0
				: 1 - (1 + (omega * ms) / 1000) * Math.exp((-omega * ms) / 1000);
		const curves = {
			easeOut: bezier(0, 0, 0.58, 1),
			settle: bezier(0.22, 1, 0.36, 1),
		};
		// A value passes when it lies between the curve one frame early and one frame late
		const check = (name, samples, curve, from, to, tolerance) => {
			let worst = 0;
			for (const [t, value] of samples) {
				const a = from + (to - from) * curve(t - 17);
				const b = from + (to - from) * curve(t + 17);
				const off = Math.max(0, Math.min(a, b) - value, value - Math.max(a, b));
				worst = Math.max(worst, off);
			}
			if (worst > tolerance)
				failures.push(`${name} off its curve by ${worst.toFixed(3)}`);
		};
		const reset = [...document.querySelectorAll("button")].find((b) =>
			/^(Reset|Replay)$/.test(b.textContent.trim())
		);
		reset.click();
		for (let i = 0; i < 4; i++) await frame();
		const opacity = (element) => Number(getComputedStyle(element).opacity);
		const matrix = (element) =>
			new DOMMatrix(getComputedStyle(element).transform);
		const samples = [];
		let zero;
		const record = async (ms, read) => {
			// React renders the press in a microtask, where the morph asks for its frame; waiting for that microtask puts
			// these samples after the animation's own update in every frame, so they read the value painted with it
			await new Promise((resolve) => queueMicrotask(resolve));
			for (;;) {
				const now = await frame();
				zero ??= now;
				if (now - zero > ms) return;
				samples.push([now - zero, read()]);
			}
		};
		if (kind === "answer" || kind === "merge") {
			// Save grows the answer bubble and Merge grows the merged chip, through the same one-shot morph
			const save = document.querySelector(
				kind === "answer" ? "[data-trace='save']" : "[data-trace='merge']"
			);
			const width = save.getBoundingClientRect().width;
			save.click();
			// The reply mounts with the press's render, which may land after this task
			const reply = () =>
				document.querySelector(
					kind === "answer"
						? "[data-trace='bubbleWrap'] > div"
						: "[data-trace='chip']"
				);
			await record(600, () => {
				const target = reply();
				return target
					? {
							o: opacity(target),
							a: matrix(target).a,
							child: opacity(target.children[0]),
							w: target.getBoundingClientRect().width,
						}
					: undefined;
			});
			if (!samples.length || !samples[0][1])
				return ["no reply on the first frame after the press"];
			const series = (key) => samples.map(([t, s]) => [t, s[key]]);
			if (reduced) {
				check(
					"reply opacity",
					series("o"),
					(t) => Math.min(1, Math.max(0, t / 150)),
					0,
					1,
					0.02
				);
				if (samples.some(([, s]) => Math.abs(s.a - 1) > 1e-3))
					failures.push("reply moved under reduced motion");
			} else {
				const s0 = width / samples.at(-1)[1].w;
				if (Math.abs(samples[0][1].a - s0) > 0.01)
					failures.push(
						`first frame scale ${samples[0][1].a.toFixed(3)}, Save's box ${s0.toFixed(3)}`
					);
				check("reply scale", series("a"), settleSpring, s0, 1, 0.02);
				check(
					"reply children",
					series("child"),
					(t) => curves.easeOut((t - 140) / 180),
					0,
					1,
					0.02
				);
			}
		} else {
			const slot = () => document.querySelector("[data-trace='slot']");
			const composer = document.querySelector("[data-trace='composer']");
			document.querySelector("[data-trace='row']").click();
			await record(400, () => ({
				o: opacity(slot()),
				x: slot().getBoundingClientRect().x,
				composer: composer.getBoundingClientRect().x,
			}));
			const series = (key) => samples.map(([t, s]) => [t, s[key]]);
			const at = (t) => curves.settle(t / 180);
			check("slot opacity", series("o"), at, 0, 1, 0.02);
			if (reduced) {
				// The mount frame still carries the slot's initial offset at opacity 0; nothing visible may slide
				if (samples.some(([, s]) => s.o > 0.01 && Math.abs(s.x - 991) > 0.5))
					failures.push("slot slid under reduced motion");
			} else check("slot x", series("x"), at, 1015, 991, 0.5);
			if (Math.abs(samples[0][1].composer - 168) > 0.5)
				failures.push(
					`composer at x ${samples[0][1].composer} on the first frame, not reflowed to 168`
				);
		}
		return failures;
	}, kind);

// Arrival fixtures. The prototype's cost-review thread lands its "finished" message live on →: four blocks settle in
// 70 ms apart and the spend chart's bars draw out at their own delays. The Hashi stories reproduce that message.
const arrivalFinishedLog =
	"~cost-review/refunds:found.refunds:progress.refunds:replayed.refunds:open-no.refunds:answer-no-escalate.refunds:merged.drift:checked.cost-review:failed.cost-review:retried";
const arrivalBlocks = {
	author: ".kz-arrive > :nth-child(1)",
	headline: ".kz-arrive > :nth-child(2)",
	figure: ".kz-arrive > :nth-child(3)",
	text: ".kz-arrive > :nth-child(4)",
};
const arrivalHashiBlocks = {
	author: "[data-arrival] > :nth-child(1)",
	headline: "[data-arrival] > :nth-child(2)",
	figure: "[data-arrival] > :nth-child(3)",
	text: "[data-arrival] > :nth-child(4)",
};
const arrivalSourceBars = {
	bar0: ".kz-draw-x:nth(0)",
	bar1: ".kz-draw-x:nth(1)",
	bar2: ".kz-draw-x:nth(2)",
	bar3: ".kz-draw-x:nth(3)",
};
const arrivalHashiBars = {
	bar0: "[data-slot='motion-arrival-mark']:nth(0)",
	bar1: "[data-slot='motion-arrival-mark']:nth(1)",
	bar2: "[data-slot='motion-arrival-mark']:nth(2)",
	bar3: "[data-slot='motion-arrival-mark']:nth(3)",
};
// The replay table's fold: its trigger, the panel that mounts under it, and the chevron that turns
const arrivalReplayFold = {
	trigger: "[data-fold='replay'] [data-slot='collapsible-trigger']",
	panel: "[data-fold='replay'] [data-slot='collapsible-content']",
	chevron: "[data-fold='replay'] [data-slot='collapsible-trigger'] svg",
};
async function arrivalPressReplay(page) {
	await page.locator("[data-slot='button']", { hasText: "Replay" }).click();
}
// The work list's reduced reference stalls 91 ms after the click while its chevron transition already runs, so its
// first painted frame sits 60 % into the curve. That trace is judged on its settled frame plus this probe of the
// source values on the live fold: the chevron turns over 150 ms on the default ease with no delay and rests open,
// and the rows rise 280 ms, 30 ms apart, or snap under reduced motion.
async function arrivalWorklistProbe(page) {
	return page.evaluate(() => {
		const failures = [];
		const fold = document.querySelector("[data-fold='steps']");
		const chevron = fold?.querySelector(
			"[data-slot='collapsible-trigger'] svg"
		);
		if (!chevron) return ["work list chevron missing"];
		const turn = getComputedStyle(chevron);
		const expect = (what, actual, wanted) => {
			if (actual !== wanted)
				failures.push(`${what} ${actual} (want ${wanted})`);
		};
		if (!turn.transitionProperty.includes("transform"))
			failures.push(
				`chevron transition-property ${turn.transitionProperty} (want transform)`
			);
		expect("chevron transition-duration", turn.transitionDuration, "0.15s");
		expect(
			"chevron transition-timing-function",
			turn.transitionTimingFunction,
			"cubic-bezier(0.4, 0, 0.2, 1)"
		);
		expect("chevron transition-delay", turn.transitionDelay, "0s");
		expect("chevron settled transform", turn.transform, "none");
		const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const rows = [...fold.querySelectorAll("[data-arrival] > *")];
		if (rows.length !== 4)
			failures.push(`${rows.length} work list rows (want 4)`);
		rows.forEach((row, index) => {
			const rise = getComputedStyle(row);
			if (reduced) expect(`row ${index} animation`, rise.animationName, "none");
			else {
				expect(`row ${index} animation`, rise.animationName, "motion-fade-up");
				expect(`row ${index} duration`, rise.animationDuration, "0.28s");
				expect(
					`row ${index} delay`,
					rise.animationDelay,
					["0s", "0.03s", "0.06s", "0.09s"][index]
				);
				expect(`row ${index} fill`, rise.animationFillMode, "backwards");
			}
		});
		return failures;
	});
}

// The cascade's rows start a few ms off their mount frame on each side, so the ±17 ms compare lands on the steep start
// of the curve. That trace is judged on its settled frame plus this probe of the source values on the opened fold:
// every row rises 280 ms on the settle ease, 30 ms apart from the second row, holding at the ninth, or snaps under
// reduced motion.
async function arrivalCascadeProbe(page) {
	return page.evaluate(() => {
		const failures = [];
		const rows = [
			...document.querySelectorAll("[data-fold='replay'] [data-arrival] > *"),
		];
		if (rows.length < 4)
			failures.push(`${rows.length} cascade rows (want at least 4)`);
		const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const expect = (what, actual, wanted) => {
			if (actual !== wanted)
				failures.push(`${what} ${actual} (want ${wanted})`);
		};
		rows.forEach((row, index) => {
			const rise = getComputedStyle(row);
			if (reduced) {
				expect(`row ${index} animation`, rise.animationName, "none");
				return;
			}
			expect(`row ${index} animation`, rise.animationName, "motion-fade-up");
			expect(`row ${index} duration`, rise.animationDuration, "0.28s");
			expect(
				`row ${index} easing`,
				rise.animationTimingFunction,
				"cubic-bezier(0.22, 1, 0.36, 1)"
			);
			expect(
				`row ${index} delay`,
				rise.animationDelay,
				[
					"0s",
					"0.03s",
					"0.06s",
					"0.09s",
					"0.12s",
					"0.15s",
					"0.18s",
					"0.21s",
					"0.24s",
				][Math.min(index, 8)]
			);
			expect(`row ${index} fill`, rise.animationFillMode, "backwards");
			expect(`row ${index} settled opacity`, rise.opacity, "1");
		});
		return failures;
	});
}

// The live message is judged on its settled frame plus this probe of the source values on its blocks: each settles
// 420 ms on the settle ease out of a 6 px rise and 4 px blur, 70 ms apart with backwards fill, or snaps under reduced motion.
async function arrivalLiveBlocksProbe(page) {
	return page.evaluate(() => {
		const failures = [];
		const blocks = [...document.querySelectorAll("[data-arrival] > *")];
		if (blocks.length !== 4) return [`${blocks.length} blocks (want 4)`];
		const expect = (what, actual, wanted) => {
			if (actual !== wanted)
				failures.push(`${what} ${actual} (want ${wanted})`);
		};
		const root = getComputedStyle(document.documentElement);
		expect("rise", root.getPropertyValue("--motion-rise").trim(), "6px");
		expect("blur", root.getPropertyValue("--motion-blur").trim(), "4px");
		const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
		blocks.forEach((block, index) => {
			const settle = getComputedStyle(block);
			if (reduced) {
				expect(`block ${index} animation`, settle.animationName, "none");
				return;
			}
			expect(`block ${index} animation`, settle.animationName, "motion-settle");
			expect(`block ${index} duration`, settle.animationDuration, "0.42s");
			expect(
				`block ${index} easing`,
				settle.animationTimingFunction,
				"cubic-bezier(0.22, 1, 0.36, 1)"
			);
			expect(
				`block ${index} delay`,
				settle.animationDelay,
				["0s", "0.07s", "0.14s", "0.21s"][index]
			);
			expect(`block ${index} fill`, settle.animationFillMode, "backwards");
		});
		expect("settled opacity", getComputedStyle(blocks[3]).opacity, "1");
		return failures;
	});
}

// Push layout (Components/PushLayout): the fixtures are sized like the reference screens, so labels compare in place.
// Each replay first plays its interaction and the inverse once: the prototype's motion runtime is warm when its traces
// record, and a cold first animation in a fresh Storybook page costs one long frame the prototype never shows. Each
// trigger then waits until the prototype's own change lands at the same point of its window (`at`, in ms from the
// start of sampling), so the windows overlap; alignBy "label" still judges every curve from its own first change.
const pushStory = (name) => `components-pushlayout--${name}`;
const pushTrack = {
	slot: "[data-slot='push-layout-slot']",
	drawer: "[data-fixture='drawer']",
	edge: "[data-slot='push-layout-slot'] > [data-slot='push-layout-edge']",
	edgeLine:
		"[data-slot='push-layout-slot'] > [data-slot='push-layout-edge'] > span:first-child",
};

// Clicks the row where it shows: at 400 px the row overflows its narrow column, under the bots panel beside it
async function pushClickRow(page) {
	const row = page.locator("[data-fixture='row']");
	const box = await row.boundingBox();
	const column = await page
		.locator("[data-slot='push-layout-content']")
		.boundingBox();
	const left = Math.max(box.x, column.x);
	const right = Math.min(box.x + box.width, column.x + column.width);
	await row.click({
		position: { x: (left + right) / 2 - box.x, y: box.height / 2 },
	});
}
const pushEscape = (page) => page.keyboard.press("Escape");

// Plays `open` then `close` (or the reverse), settling after each, before sampling starts
function pushWarm(first, second) {
	return async (page) => {
		await first(page);
		await page.waitForTimeout(700);
		await second(page);
		await page.waitForTimeout(700);
	};
}

// Starts the interaction `at` ms after sampling began (sampling starts 32 ms before the action runs)
function pushAt(ms, action) {
	return async (page, ctx) => {
		await page.waitForTimeout(Math.max(0, ms - 32));
		await action(page, ctx);
	};
}

// Reads one golden-set trace; node modules load lazily so this step's helpers declare no shared top-level imports
async function pushReadTrace(id, reduced) {
	const fs = await import("node:fs");
	const os = await import("node:os");
	const path = await import("node:path");
	const file = path.join(
		os.homedir(),
		"Projects/kaizen-baselines/design-reference-v1/motion",
		`${id}${reduced ? "--reduced" : ""}.json`
	);
	return JSON.parse(fs.readFileSync(file, "utf8"));
}

// When the prototype processed each step of its drag: the times the label's box changed, from the first change
async function pushRecordedSteps(id, reduced, label) {
	const trace = await pushReadTrace(id, reduced);
	const times = [];
	let last;
	for (const frame of trace.frames) {
		const el = frame.els[label];
		const key = el ? `${el.x} ${el.w}` : "gone";
		if (last !== undefined && key !== last) times.push(frame.t);
		last = key;
	}
	return times.map((t) => t - times[0]);
}

// Milliseconds between the first changes of two labels in the prototype's trace
async function pushRecordedLead(id, reduced, from, to) {
	const trace = await pushReadTrace(id, reduced);
	const first = (label) => {
		let last;
		for (const frame of trace.frames) {
			const el = frame.els[label];
			const key = el ? `${el.x} ${el.w} ${el.o}` : "gone";
			if (last !== undefined && key !== last) return frame.t;
			last = key;
		}
		return 0;
	};
	return Math.max(0, first(to) - first(from));
}

// The recipe's edge drag (press the separator's center at y 400, move by dx in `steps` steps, release), paced like
// the prototype processed it. `changes` names the step behind each recorded change of `label` (by default the first
// steps in order); steps between two changes fall evenly between them, and steps after the last follow at once.
// Pointer events are queued without waiting for each round trip, so their spacing follows the recording. `startAt`
// is the hover's time in the window, as in `at`.
const pushSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function pushPacedDrag({ id, dx, steps, label, hoverLabel, startAt, changes }) {
	return async (page, ctx) => {
		const begun = Date.now();
		const reduced = await page.evaluate(
			() => matchMedia("(prefers-reduced-motion: reduce)").matches
		);
		const times = await pushRecordedSteps(id, reduced, label);
		const stepOf = changes ?? times.map((_, i) => i + 1);
		const schedule = [];
		for (let i = 0; i < times.length; i++) {
			const from = i ? stepOf[i - 1] : 0;
			const before = i ? times[i - 1] : times[0];
			for (let step = from + 1; step <= stepOf[i]; step++)
				schedule.push(
					before + ((times[i] - before) * (step - from)) / (stepOf[i] - from)
				);
		}
		while (schedule.length < steps) schedule.push(times.at(-1) ?? 0);
		// The first step lands as long after the hover as it did in the prototype
		const lead = hoverLabel
			? await pushRecordedLead(id, reduced, hoverLabel, label)
			: 0;
		// A phone-width slot takes over its column and has no edge, as in the source: nothing to drag
		const box = await ctx.box("edge").catch(() => null);
		if (!box?.width) return;
		const x = box.x + box.width / 2;
		await pushSleep(Math.max(0, startAt - 32 - (Date.now() - begun)));
		const queued = [page.mouse.move(x, 400), page.mouse.down()];
		const start = Date.now() + lead;
		for (let i = 0; i < steps; i++) {
			await pushSleep(Math.max(0, schedule[i] - (Date.now() - start)));
			queued.push(page.mouse.move(x + (dx * (i + 1)) / steps, 400));
		}
		await Promise.all(queued);
		await page.mouse.up();
	};
}

const pushOpenLoad = (page) =>
	page.locator("[aria-label='Open step load_customers']").click();

// The source slot timing (lib/motion: slot.enter .18 s, slot.exit .14 s, slot.offset 24 px, ease.settle), asserted
// on the live slot for the ids whose reference stalls during the slot's start. It watches the slot through `trigger`:
// the opacity animation's duration and easing, and the largest x offset it shows (the offset jumps when reduced).
const pushSettle = "cubic-bezier(0.22, 1, 0.36, 1)";
async function pushSlotTiming(page, trigger, phase) {
	await page.evaluate(() => {
		window.__pushSlot = new Promise((resolve) => {
			const seen = { timing: null, offset: 0, slot: false };
			const start = performance.now();
			const tick = () => {
				const el = document.querySelector("[data-slot='push-layout-slot']");
				if (el) {
					seen.slot = true;
					const fade = el
						.getAnimations()
						.find((a) => a.effect?.getKeyframes().some((k) => "opacity" in k));
					if (fade && !seen.timing) {
						const timing = fade.effect.getTiming();
						seen.timing = { duration: timing.duration, easing: timing.easing };
					}
					const x = Math.abs(new DOMMatrix(getComputedStyle(el).transform).m41);
					seen.offset = Math.max(seen.offset, x);
				}
				if (performance.now() - start < 500) requestAnimationFrame(tick);
				else resolve(seen);
			};
			requestAnimationFrame(tick);
		});
	});
	await trigger(page);
	const seen = await page.evaluate(() => window.__pushSlot);
	const reduced = await page.evaluate(
		() => matchMedia("(prefers-reduced-motion: reduce)").matches
	);
	const want = phase === "enter" ? 180 : 140;
	const failures = [];
	if (!seen.slot) return [`${phase}: no slot seen`];
	if (!seen.timing) failures.push(`${phase}: no opacity animation on the slot`);
	else {
		if (seen.timing.duration !== want)
			failures.push(`${phase} duration ${seen.timing.duration}, want ${want}`);
		if (seen.timing.easing.replace(/\s/g, "") !== pushSettle.replace(/\s/g, ""))
			failures.push(
				`${phase} easing ${seen.timing.easing}, want ${pushSettle}`
			);
	}
	// The x offset animates to or from 24 px; reduced motion jumps it, so only the end state counts there
	if (!reduced && (seen.offset < 18 || seen.offset > 24.01))
		failures.push(
			`${phase} largest x offset ${seen.offset.toFixed(2)}, want 18-24`
		);
	return failures;
}

async function pushResetStory(page) {
	await page.getByRole("button", { name: "Reset", exact: true }).click();
	await page.mouse.move(720, 860);
	await page.waitForTimeout(600);
}

// session-open: the drawer closes and reopens with the source exit and enter timing
async function pushSessionProbe(page) {
	const failures = await pushSlotTiming(page, pushEscape, "exit");
	await page.waitForTimeout(600);
	failures.push(...(await pushSlotTiming(page, pushClickRow, "enter")));
	await page.waitForTimeout(600);
	return failures;
}

// The edge's line fades in over the source's 150 ms with Tailwind's default curve, as the prototype's duration-150 does
async function pushEdgeLineFailures(page) {
	return page.evaluate(() => {
		const line = document.querySelector(
			"[data-slot='push-layout-slot'] > [data-slot='push-layout-edge'] > span:first-child"
		);
		if (!line) return ["edge line missing"];
		const style = getComputedStyle(line);
		const failures = [];
		if (style.transitionProperty !== "opacity")
			failures.push(
				`edge line transition ${style.transitionProperty}, want opacity`
			);
		if (style.transitionDuration !== "0.15s")
			failures.push(
				`edge line duration ${style.transitionDuration}, want 0.15s`
			);
		if (style.transitionTimingFunction !== "cubic-bezier(0.4, 0, 0.2, 1)")
			failures.push(`edge line easing ${style.transitionTimingFunction}`);
		return failures;
	});
}

// panel-resize-drag: the drag left the panel 60 px wider, released, with the source edge-line fade
async function pushResizeProbe(page) {
	const failures = await pushEdgeLineFailures(page);
	const state = await page.evaluate(() => ({
		width: document
			.querySelector("[data-fixture='panel']")
			?.getBoundingClientRect().width,
		resizing: document.documentElement.hasAttribute("data-push-resizing"),
	}));
	if (state.width !== 500)
		failures.push(`panel width ${state.width}, want 500`);
	if (state.resizing) failures.push("resize state left on the page");
	return failures;
}

// panel-hide: the panel is gone and the thread took the released width; a fresh drag past the minimum hides it
// with the source exit timing
async function pushHideProbe(page) {
	const failures = [];
	const before = await page.evaluate(() => ({
		slot: !!document.querySelector("[data-slot='push-layout-slot']"),
		thread: document
			.querySelector("[data-fixture='thread']")
			?.getBoundingClientRect().width,
	}));
	if (before.slot) failures.push("slot still open after the hide");
	if (before.thread !== 720)
		failures.push(`thread width ${before.thread}, want 720`);
	await pushResetStory(page);
	failures.push(...(await pushEdgeLineFailures(page)));
	const edge = await page
		.locator("[data-slot='push-layout-slot'] > [data-slot='push-layout-edge']")
		.boundingBox();
	if (!edge) return [...failures, "edge missing after reset"];
	const x = edge.x + edge.width / 2;
	await page.mouse.move(x, 400);
	await page.mouse.down();
	for (let i = 1; i <= 6; i++) await page.mouse.move(x + 20 * i, 400);
	failures.push(
		...(await pushSlotTiming(
			page,
			async (page) => {
				await page.mouse.move(x + 600, 400);
				await page.mouse.up();
			},
			"exit"
		))
	);
	return failures;
}

// A canvas glide settles with the open (or last) step centered horizontally and the zoom untouched
function pushCenteredProbe(step) {
	return (page) =>
		page.evaluate((step) => {
			const failures = [];
			const canvas = document
				.querySelector("[data-fixture='canvas']")
				?.getBoundingClientRect();
			const node = document
				.querySelector(`[aria-label='Open step ${step}']`)
				?.getBoundingClientRect();
			const viewport = document.querySelector("[data-fixture='viewport']");
			if (!canvas || !node || !viewport)
				return ["canvas, node or viewport missing"];
			const matrix = new DOMMatrix(getComputedStyle(viewport).transform);
			if (matrix.a !== 1 || matrix.d !== 1)
				failures.push(`zoom ${matrix.a}/${matrix.d}, want 1`);
			const offset = node.x + node.width / 2 - (canvas.x + canvas.width / 2);
			if (Math.abs(offset) > 1)
				failures.push(
					`${step} center ${offset.toFixed(1)} px off the canvas center`
				);
			return failures;
		}, step);
}

// The source's orb parts (scripts/checks/motion.mjs in the prototype), under a host selector
const orbParts = {
	working: "[data-orb] > span > span > span > span:nth-child(3)",
	band: "[data-orb] .orb-band",
	spin: "[data-orb] .orb-spin",
	core: "[data-orb] .orb-core",
	flood:
		"[data-orb] span[style*='radial-gradient'], [data-orb] span[style*='mask-image: none']",
	eyes: "[data-orb] span:has(> [class*='orb-blink'])",
	blink: "[data-orb] [class*='orb-blink']",
	check: "[data-orb] path[pathLength]",
	pop: "[data-orb] > span > span > span",
};
const orbTrack = (host) =>
	Object.fromEntries(
		Object.entries(orbParts).map(([k, v]) => [
			`orb.${k}`,
			v
				.split(", ")
				.map((part) => `${host} ${part}`)
				.join(", "),
		])
	);

// orb.css in the prototype: each loop's keyframes, duration and curve, running only in its state, and no
// animation at all under reduced motion
const orbLoops = {
	"orb-spin": ["orb-turn", "4.33s", "linear"],
	"orb-core": ["orb-turn", "7.9s", "linear"],
	"orb-wobble": ["orb-wobble", "2.9s", "cubic-bezier(0.65, 0, 0.35, 1)"],
	"orb-band": ["orb-band", "2s", null],
	"orb-drift": ["orb-turn", "48s", "linear"],
	"orb-grain": ["orb-grain", "0.5s", "steps(1)"],
};

function orbLoopProbe(running) {
	return async (page) => {
		const live = await page.evaluate((classes) => {
			const orb = document.querySelector("main [data-orb]");
			const out = {
				state: orb?.getAttribute("data-state"),
				reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
				loops: {},
			};
			for (const name of classes) {
				const el = orb?.querySelector(`.${name}`);
				if (!el) continue;
				const s = getComputedStyle(el);
				out.loops[name] = [
					s.animationName,
					s.animationDuration,
					s.animationTimingFunction,
					s.animationPlayState,
				];
			}
			return out;
		}, Object.keys(orbLoops));
		const failures = [];
		for (const [name, [keyframes, duration, easing]] of Object.entries(
			orbLoops
		)) {
			const got = live.loops[name];
			if (!got) continue;
			if (live.reduced) {
				if (got[0] !== "none")
					failures.push(`${name} animates under reduced motion`);
				continue;
			}
			if (got[0] !== keyframes) failures.push(`${name} keyframes ${got[0]}`);
			if (got[1] !== duration)
				failures.push(`${name} duration ${got[1]}, want ${duration}`);
			if (easing && got[2] !== easing)
				failures.push(`${name} easing ${got[2]}`);
			const want = running.includes(name) ? "running" : "paused";
			if (got[3] !== want)
				failures.push(`${name} ${got[3]} in ${live.state}, want ${want}`);
		}
		if (!live.reduced && !Object.keys(live.loops).length)
			failures.push("no orb loops found");
		return failures;
	};
}

// LiveOrb.tsx: Merge settles the orb on success, with the check drawn and the flood mask gone
async function orbSuccessProbe(page) {
	await page.waitForTimeout(1600);
	const live = await page.evaluate(() => {
		const orb = document.querySelector("main header > [data-orb]");
		const check = orb?.querySelector("path[pathLength]");
		const flood = orb?.querySelector(
			"span[style*='radial-gradient'], span[style*='mask-image: none']"
		);
		return {
			state: orb?.getAttribute("data-state"),
			check: check ? getComputedStyle(check).opacity : null,
			opacity: flood ? getComputedStyle(flood).opacity : null,
			mask: flood?.style.maskImage ?? null,
			reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
		};
	});
	const failures = [];
	if (live.state !== "success")
		failures.push(`state ${live.state}, want success`);
	if (live.check !== "1") failures.push(`check opacity ${live.check}, want 1`);
	if (live.mask === null) failures.push("no flood layer");
	else if (live.reduced) {
		// LiveOrb: under reduced motion the flood fades in unmasked
		if (live.mask !== "none" || live.opacity !== "1")
			failures.push(`reduced flood mask ${live.mask}, opacity ${live.opacity}`);
	} else {
		// LiveOrb: at a full flood the solid front sits at 1.4 orb radii with a 0.32 soft edge, so the black stop
		// is 1.08/1.4 of the transparent one whatever the orb's radius
		const [solid, edge] = [/black ([\d.]+)%/, /transparent ([\d.]+)%/].map(
			(re) => Number(re.exec(live.mask)?.[1])
		);
		if (!(Math.abs(solid / edge - 1.08 / 1.4) < 0.005) || live.opacity !== "1")
			failures.push(`flood front ${live.mask}, opacity ${live.opacity}`);
	}
	return failures;
}

// Chat.tsx:647-651 in the prototype: Merge grows the chip out of the button through the one-shot morph, the bot's
// orb floods to success, and the status pill settles on one label, Done
async function mergeChipProbe(page) {
	const failures = [
		...(await sharedElementTimingProbe("merge")(page)),
		...(await orbSuccessProbe(page)),
	];
	const labels = await page.evaluate(() =>
		[
			...document.querySelectorAll(
				"main header [data-slot='motion-label-text']"
			),
		].map((label) => label.textContent)
	);
	if (labels.length !== 1 || labels[0] !== "Done")
		failures.push(`status labels ${JSON.stringify(labels)}, want ["Done"]`);
	return failures;
}

// Hint.tsx in the prototype: the popup fades and scales from .97 over 150 ms on the settle curve, with no
// slide and no keyframe animation, and only fades under reduced motion
async function tooltipProbe(page) {
	const tip = page.locator("[data-slot='tooltip-content']").first();
	if (!(await tip.count())) {
		await page.getByRole("button", { name: "Show outputs" }).hover();
		await page.waitForTimeout(700);
	}
	const live = await page.evaluate(() => {
		const el = document.querySelector("[data-slot='tooltip-content']");
		if (!el) return null;
		const s = getComputedStyle(el);
		return {
			animation: s.animationName,
			property: s.transitionProperty,
			duration: s.transitionDuration,
			easing: s.transitionTimingFunction,
			reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
		};
	});
	if (!live) return ["no tooltip open"];
	const failures = [];
	if (live.animation !== "none")
		failures.push(`animation ${live.animation}, want none`);
	const want = live.reduced ? "opacity" : "opacity, scale";
	if (live.property !== want)
		failures.push(`transition ${live.property}, want ${want}`);
	if (live.duration !== "0.15s")
		failures.push(`duration ${live.duration}, want 0.15s`);
	if (live.easing !== "cubic-bezier(0.22, 1, 0.36, 1)")
		failures.push(`easing ${live.easing}`);
	return failures;
}

// Toaster.tsx in the prototype mounts Sonner bottom-left with a 6000 ms lifetime that pauses while hovered; the
// enter and exit are Sonner's own CSS (the same sonner 2.0.7 on both sides). Shows a toast, reads its resolved
// transition, holds the pointer on it past 6 s, then leaves and waits for it to go.
async function toastProbe(page) {
	await click("Copy as Markdown")(page);
	const toastEl = page.locator("[data-sonner-toast]").first();
	await toastEl.waitFor();
	const live = await toastEl.evaluate((el) => {
		const s = getComputedStyle(el);
		const toaster = el.closest("[data-sonner-toaster]");
		return {
			transition: `${s.transitionProperty} ${s.transitionDuration}`,
			position: `${toaster?.getAttribute("data-y-position")}-${toaster?.getAttribute("data-x-position")}`,
		};
	});
	const failures = [];
	if (live.position !== "bottom-left")
		failures.push(`position ${live.position}`);
	// Sonner drops its transition under reduced motion, in the source as here
	const reduced = await page.evaluate(
		() => matchMedia("(prefers-reduced-motion: reduce)").matches
	);
	if (
		reduced
			? !live.transition.startsWith("none")
			: !/transform.*opacity|opacity.*transform/.test(live.transition)
	)
		failures.push(`transition ${live.transition}`);
	const box = await toastEl.boundingBox();
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.waitForTimeout(6600);
	if (!(await toastEl.isVisible())) failures.push("toast left while hovered");
	await page.mouse.move(0, 0);
	// Sonner resumes from the time left when the pointer arrived (well under 6 s here)
	try {
		await toastEl.waitFor({ state: "detached", timeout: 7000 });
	} catch {
		failures.push("toast still open 7 s after the pointer left");
	}
	return failures;
}

// StatusPill.tsx in the prototype: a new label rises 4 px into place and fades in over 150 ms while the old one
// leaves upward, and the pill resizes once; under reduced motion only the opacity changes
async function motionLabelProbe(page) {
	await page.keyboard.press("ArrowLeft");
	await page.waitForTimeout(600);
	await page.keyboard.press("ArrowRight");
	await page.waitForTimeout(40);
	const early = await page.evaluate(() =>
		[...document.querySelectorAll("main [data-slot='motion-label-text']")].map(
			(el) => ({
				text: el.textContent,
				opacity: Number(getComputedStyle(el).opacity),
				y: new DOMMatrixReadOnly(getComputedStyle(el).transform).m42,
			})
		)
	);
	await page.waitForTimeout(900);
	const late = await page.evaluate(() => {
		const pill = document.querySelector("main [data-slot='motion-label']");
		return {
			texts: [...pill.querySelectorAll("[data-slot='motion-label-text']")].map(
				(el) => el.textContent
			),
			status: pill.querySelector(".sr-only")?.textContent,
			reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
		};
	});
	const failures = [];
	const entering = early.find((el) => el.text === "Needs you");
	if (!entering) failures.push("new label not mounted 40 ms after the change");
	else {
		if (entering.opacity >= 1)
			failures.push("new label already opaque at 40 ms, want a 150 ms fade");
		const y = entering.y;
		if (late.reduced ? y !== 0 : !(y > 0 && y <= 4))
			failures.push(
				`new label offset ${y} px at 40 ms, want ${late.reduced ? "0" : "0–4"}`
			);
	}
	if (late.texts.length !== 1 || late.texts[0] !== "Needs you")
		failures.push(`settled labels ${JSON.stringify(late.texts)}`);
	if (late.status !== "Needs you") failures.push(`status text ${late.status}`);
	return failures;
}

// RollingNumber.tsx:4,30-38,67 in the prototype: the changed digits move one em over 350 ms on
// cubic-bezier(0.4, 0, 0.2, 1) after two frames, the old glyphs clear at 400 ms, and under reduced motion the
// transition is off. Plays the flag once more and reads the live digit columns frame by frame.
async function rollingNumberProbe(page) {
	await click("Reset")(page);
	await page.waitForTimeout(500);
	const live = await page.evaluate(async () => {
		const flag = [...document.querySelectorAll("button")].find(
			(b) => b.textContent.trim() === "Flag"
		);
		if (!flag) return null;
		const start = performance.now();
		flag.click();
		const frames = [];
		while (performance.now() - start < 600) {
			await new Promise((r) => requestAnimationFrame(r));
			const digits = [
				...document.querySelectorAll("[data-slot='rolling-number-digit']"),
			];
			frames.push({
				t: performance.now() - start,
				count: digits.length,
				transforms: digits.map((d) => d.style.transform),
				timing: digits.map((d) => {
					const s = getComputedStyle(d);
					return `${s.transitionProperty} ${s.transitionDuration} ${s.transitionTimingFunction}`;
				}),
				label: document.querySelector("main .sr-only")?.textContent,
			});
		}
		return frames;
	});
	if (!live) return ["no button Flag"];
	const reduced = await page.evaluate(
		() => matchMedia("(prefers-reduced-motion: reduce)").matches
	);
	const failures = [];
	const rolling = live.filter((f) => f.count > 0);
	if (!rolling.length) return ["no digit rolled"];
	if (rolling[0].count !== 2)
		failures.push(`${rolling[0].count} digits rolled, want 2 ($992 → $928)`);
	// Falling number: the columns start one em up and come down to rest
	if (rolling[0].transforms.some((tf) => tf !== "translateY(-1em)"))
		failures.push(
			`digits start at ${rolling[0].transforms[0]}, want translateY(-1em)`
		);
	if (
		!rolling.some((f) =>
			f.transforms.every(
				(tf) => tf === "translateY(0px)" || tf === "translateY(0)"
			)
		)
	)
		failures.push("digits never reach translateY(0)");
	const want = reduced
		? "none"
		: // Tailwind v4's transition-transform, as in the source
			"transform, translate, scale, rotate 0.35s cubic-bezier(0.4, 0, 0.2, 1)";
	for (const timing of rolling[0].timing)
		if (!timing.startsWith(want))
			failures.push(`digit transition ${timing}, want ${want}`);
	const cleared = live.find((f) => f.t > rolling[0].t && f.count === 0);
	if (!cleared) failures.push("old digits never clear");
	else if (cleared.t < 400 - 17 || cleared.t > 400 + 34)
		failures.push(`old digits clear at ${Math.round(cleared.t)} ms, want 400`);
	if (live.at(-1).label !== "$928 exposed.")
		failures.push(`screen reader text ${live.at(-1).label}`);
	// Chat.tsx:589 and kz-motion.css in the prototype: the reply arrives as a block that rises on kz-settle, 420 ms on
	// cubic-bezier(0.22, 1, 0.36, 1) with no delay, and holds still under reduced motion
	const reply = await page.evaluate(() => {
		const text = [...document.querySelectorAll("main p")].find((p) =>
			p.textContent.includes("Updated the total")
		);
		const block = text?.closest("[data-arrival] > *");
		if (!block) return null;
		const s = getComputedStyle(block);
		return `${s.animationName} ${s.animationDuration} ${s.animationTimingFunction} ${s.animationDelay}`;
	});
	const wantReply = reduced
		? "none"
		: "motion-settle 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0s";
	if (!reply) failures.push("no arriving reply block");
	else if (!reply.startsWith(wantReply))
		failures.push(`reply animation ${reply}, want ${wantReply}`);
	return failures;
}

// GlideHighlight.tsx in the prototype: the layer moves top and height (and opacity) over 200 ms on
// cubic-bezier(0.23, 1, 0.32, 1), with no transition under reduced motion, and lands on the hovered row's box.
async function glideHighlightProbe(page) {
	const rows = page.locator("[data-glide-row]");
	await rows.nth(0).hover();
	await page.waitForTimeout(400);
	await rows.nth(2).hover();
	await page.waitForTimeout(400);
	const live = await page.evaluate(() => {
		const layer = document.querySelector("[data-slot='glide-highlight-layer']");
		const row = document.querySelectorAll("[data-glide-row]")[2];
		const s = getComputedStyle(layer);
		const a = layer.getBoundingClientRect();
		const b = row.getBoundingClientRect();
		return {
			property: s.transitionProperty,
			duration: s.transitionDuration,
			easing: s.transitionTimingFunction,
			reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
			dy: Math.abs(a.top - b.top),
			dh: Math.abs(a.height - b.height),
		};
	});
	const failures = [];
	if (live.reduced) {
		if (live.property !== "none")
			failures.push(`transition ${live.property}, want none`);
	} else {
		if (live.property !== "top, height, opacity")
			failures.push(`transition property ${live.property}`);
		if (!live.duration.startsWith("0.2s"))
			failures.push(`duration ${live.duration}, want 0.2s`);
		if (!live.easing.startsWith("cubic-bezier(0.23, 1, 0.32, 1)"))
			failures.push(`easing ${live.easing}`);
	}
	if (live.dy > 0.5 || live.dh > 0.5)
		failures.push(
			`layer off its row by ${live.dy.toFixed(1)} px top, ${live.dh.toFixed(1)} px height`
		);
	return failures;
}

// RollingNumber.tsx in the prototype: a change that lands mid-roll mounts a fresh roll from the start position, so two
// Previous step presses 120 ms apart roll the position twice and settle on the second value
async function rapidRetargetProbe(page) {
	// The replay leaves the drawer on step 1, so step back to 3 first
	for (let i = 0; i < 2; i++) {
		await click("Next step")(page);
		await page.waitForTimeout(500);
	}
	const live = await page.evaluate(async () => {
		const previous = [...document.querySelectorAll("button")].find(
			(b) => b.textContent.trim() === "Previous step"
		);
		if (!previous) return null;
		const digits = () => [
			...document.querySelectorAll(
				"[data-fixture='position'] [data-slot='rolling-number-digit']"
			),
		];
		const start = performance.now();
		let second = null;
		previous.click();
		const frames = [];
		while (performance.now() - start < 900) {
			await new Promise((r) => requestAnimationFrame(r));
			if (second === null && performance.now() - start >= 120) {
				previous.click();
				second = performance.now() - start;
			}
			const columns = digits();
			frames.push({
				t: performance.now() - start,
				transforms: columns.map((d) => d.style.transform),
				timing: columns.map((d) => {
					const s = getComputedStyle(d);
					return `${s.transitionProperty} ${s.transitionDuration} ${s.transitionTimingFunction}`;
				}),
				text: document.querySelector("[data-fixture='position'] .sr-only")
					?.textContent,
			});
		}
		return { frames, second };
	});
	if (!live) return ["no button Previous step"];
	const reduced = await page.evaluate(
		() => matchMedia("(prefers-reduced-motion: reduce)").matches
	);
	const failures = [];
	const { frames, second } = live;
	const atStart = (f) => f.transforms.some((tf) => tf === "translateY(-1em)");
	const first = frames.find((f) => f.t < second && atStart(f));
	if (!first)
		failures.push("first press never mounts a roll at translateY(-1em)");
	const again = frames.find((f) => f.t > second && atStart(f));
	if (!again)
		failures.push("second press never restarts the roll at translateY(-1em)");
	const want = reduced
		? "none"
		: "transform, translate, scale, rotate 0.35s cubic-bezier(0.4, 0, 0.2, 1)";
	for (const timing of (again ?? first)?.timing ?? [])
		if (!timing.startsWith(want))
			failures.push(`digit transition ${timing}, want ${want}`);
	const cleared = frames.find((f) => f.t > second && f.transforms.length === 0);
	if (!cleared) failures.push("old digits never clear after the second press");
	else if (cleared.t - second < 400 - 17 || cleared.t - second > 400 + 50)
		failures.push(
			`old digits clear ${Math.round(cleared.t - second)} ms after the second press, want 400`
		);
	if (frames.at(-1).text !== "Step 1 of 6")
		failures.push(
			`position settles on ${frames.at(-1).text}, want Step 1 of 6`
		);
	return failures;
}

export const traces = {
	"verdict-open": {
		ms: 1500,
		alignBy: "label",
		hashi: {
			story: "components-sharedelement--one-shot",
			track: {
				card: "[data-trace='card']",
				ask: "[data-trace='ask']",
				save: "[data-trace='save']",
			},
			action: async (page) => {
				await page.keyboard.press("n");
			},
		},
		// The card arrives without a morph (nothing captured a box for it) and the thread follows it to the end
		probe: async (page) =>
			page.evaluate(() => {
				const failures = [];
				for (const label of ["card", "ask", "save"]) {
					const element = document.querySelector(`[data-trace='${label}']`);
					if (!element) failures.push(`no ${label}`);
					else if (element.style.transformOrigin)
						failures.push(`${label} was morphed`);
				}
				const thread = document.querySelector("section[aria-label='Thread']");
				const end = thread.scrollHeight - thread.clientHeight;
				if (Math.abs(end - thread.scrollTop) > 1)
					failures.push(
						`thread stopped ${end - thread.scrollTop}px short of the end`
					);
				return failures;
			}),
	},
	"verdict-answer": {
		ms: 1800,
		alignBy: "label",
		hashi: {
			story: "components-sharedelement--one-shot-answer",
			track: {
				save: "[data-trace='save']",
				card: "[data-trace='card']",
				bubble: "[data-trace='bubble']",
				bubbleWrap: "[data-trace='bubbleWrap']",
				merge: "[data-trace='merge']",
			},
			action: (page, ctx) => sharedElementClick(page, ctx, "save"),
		},
		probe: sharedElementTimingProbe("answer"),
	},
	// Supplemental traces recorded from the prototype for this coverage: interactions the golden set never captured
	"drawer-tab-glide": {
		about: "Step drawer tabs: the underline glides from Diff to Logs",
		ms: 700,
		boxAlign: true,
		source: {
			state: "needs-you/step-3/diff",
			track: {
				indicator:
					"section[aria-label^='Step '] [role='tablist'] span.absolute.bottom-0",
				logs: "section[aria-label^='Step '] [role='tab']:text-is('Logs')",
			},
			action: (page) =>
				page
					.locator("section[aria-label^='Step '] [role='tab']", {
						hasText: /^Logs$/,
					})
					.click(),
		},
		hashi: {
			story: "primitives-tabs--kaizen-drawer-glide",
			track: {
				indicator: "[data-slot='tabs-indicator']",
				logs: "[role='tab']:text-is('Logs')",
			},
			// The story's own checks leave the underline on Tool calls; the source starts on Diff
			setup: async (page) => {
				await page.waitForTimeout(600);
				await page.getByRole("tab", { name: "Diff", exact: true }).click();
				await page.waitForTimeout(500);
			},
			// The prototype's first change comes 85 ms (reduced 81 ms) after the click
			action: after(85, 81, (page) =>
				page.getByRole("tab", { name: "Logs", exact: true }).click()
			),
		},
	},
	"unequal-row-glide": {
		about:
			"Bots sidebar: the highlight glides from a 28 px chat row down to a 30 px bot row",
		ms: 900,
		boxAlign: true,
		source: {
			state: "needs-you",
			track: {
				highlight: "main span[aria-hidden].bg-hover",
				from: "[data-glide-row]:nth(4)",
				to: "[data-glide-row]:nth(5)",
			},
			setup: async (page) => {
				await page.locator("[data-glide-row]").nth(4).hover();
				await page.waitForTimeout(500);
			},
			action: (page) => page.locator("[data-glide-row]").nth(5).hover(),
		},
		hashi: {
			story: "components-glidehighlight--sidebar-glide",
			track: {
				highlight: "main [data-slot='glide-highlight-layer']",
				from: "[data-glide-row]:nth(3)",
				to: "[data-glide-row]:nth(4)",
			},
			setup: async (page) => {
				await page.locator("[data-glide-row]").nth(3).hover();
				await page.waitForTimeout(500);
			},
			action: (page) => page.locator("[data-glide-row]").nth(4).hover(),
		},
		probe: glideHighlightProbe,
	},
	"rapid-number-retarget": {
		about:
			"Step drawer: Previous step twice in quick succession; the header position rolls again mid-roll",
		ms: 1200,
		boxAlign: true,
		source: {
			state: "needs-you/step-3/diff",
			track: {
				header: "section[aria-label^='Step '] [data-kz='PanelHeader']",
				digits:
					"section[aria-label^='Step '] [data-kz='PanelHeader'] span.tabular-nums span.inline-block > span",
			},
			action: twice("Previous step"),
		},
		hashi: {
			story: "components-motioncrossfade--swap",
			track: {
				header: `${stepDrawer} [data-fixture='header']`,
				digits: `${stepDrawer} [data-fixture='position'] [data-slot='rolling-number'] span.inline-block > span`,
			},
			// The prototype's first roll starts 89 ms (reduced 64 ms) later, and its second press lands 46 ms (reduced
			// 40 ms) later again, from render cost
			action: after(89, 64, twice("Previous step", 166, 160)),
		},
		probe: rapidRetargetProbe,
	},
	"merge-chip": {
		ms: 2300,
		boxAlign: true,
		hashi: {
			story: "components-sharedelement--one-shot-merge",
			track: {
				merge: "[data-trace='merge']",
				chip: "[data-trace='chip']",
				decision: "div:has(> [data-trace='merge'])",
				pill: "main header [data-slot='motion-label']",
				pillLabel: "main header [data-slot='motion-label-text']",
				...orbTrack("main header >"),
			},
			// The prototype's merge renders 110 ms (reduced 121 ms) before its first change
			action: after(110, 121, (page, ctx) =>
				sharedElementClick(page, ctx, "merge")
			),
		},
		// As in orb-success, the reference's reduced orb.flood selector tracked another orb on the source page
		ignore: { reduced: ["orb.flood"] },
		probe: mergeChipProbe,
	},
	"step-drawer-open": {
		ms: 1500,
		alignBy: "label",
		hashi: {
			story: "components-sharedelement--selection",
			track: {
				drawer: "[data-trace='drawer']",
				slot: "[data-trace='slot']",
				glide: "button[aria-current] > [data-slot='shared-element']",
				row: "[data-trace='row']:nth(0)",
				composer: "[data-trace='composer']",
			},
			action: (page, ctx) => sharedElementClick(page, ctx, "row"),
		},
		probe: sharedElementTimingProbe("drawer"),
	},
	"motion-retarget": {
		about:
			"The work-list highlight glides to a row, then retargets to another as it first moves, without restarting",
		ms: 900,
		alignBy: "label",
		source: {
			state: "needs-you/step-3/diff",
			track: {
				glide: "button[aria-current] > span.absolute",
				rowA: "button[aria-label^='Open step: ']:nth(3)",
				rowB: "button[aria-label^='Open step: ']:nth(5)",
			},
			action: sharedElementRetarget("button[aria-current] > span.absolute"),
		},
		hashi: {
			story: "components-sharedelement--interrupted",
			track: {
				glide: "button[aria-current] > [data-slot='shared-element']",
				rowA: "[data-trace='row']:nth(3)",
				rowB: "[data-trace='row']:nth(5)",
			},
			action: sharedElementRetarget(
				"button[aria-current] > [data-slot='shared-element']"
			),
		},
		probe: sharedElementRetargetProbe,
	},
	// Presence and crossfade: source-sized fixtures in the MotionPresence and MotionCrossfade stories
	"home-to-chat": {
		alignBy: "label",
		ms: 1500,
		boxAlign: true,
		hashi: {
			story: "components-motionpresence--composed",
			track: {
				homeOrb: "[data-fixture='home-orb']",
				chatOrb: "[data-fixture='chat-orb']",
				title: "main header h1",
				pill: "[data-fixture='pill']",
				bots: "main > [data-slot='motion-presence']",
				screen: "main > [data-slot='motion-crossfade']",
			},
			action: after(155, 118, click("Open chat")),
		},
		probe: liveProbe({
			reset: "Back to Home",
			trigger: "Open chat",
			selectors: {
				bots: "main > [data-slot='motion-presence']",
				screen: "main > [data-slot='motion-crossfade']",
			},
			// The side panel fades on both settings; the screen fade is dropped under reduced motion
			expect: (reduced) => ({
				bots: { animation: fadeIn(300) },
				screen: {
					animation: reduced
						? null
						: { css: true, duration: 200, from: { o: "0" }, to: { o: "1" } },
				},
			}),
		}),
	},
	"step-drawer-next": {
		ms: 1200,
		boxAlign: true,
		hashi: {
			story: "components-motioncrossfade--swap",
			track: {
				drawer: stepDrawer,
				header: `${stepDrawer} [data-fixture='header']`,
				roll: `${stepDrawer} [data-fixture='position']`,
				body: `${stepDrawer} [data-slot='motion-crossfade']`,
				glide: "button[aria-current] > span[aria-hidden]",
			},
			action: after(80, 80, click("Previous step")),
		},
	},
	"session-next": {
		alignBy: "label",
		ms: 1200,
		boxAlign: true,
		hashi: {
			story: "components-motioncrossfade--session",
			track: {
				drawer: sessionDrawer,
				roll: `${sessionDrawer} [data-fixture='position']`,
				title: `${sessionDrawer} [data-fixture='header'] h2`,
				body: `${sessionDrawer} [data-slot='motion-crossfade']`,
			},
			action: after(38, 38, click("Previous session")),
		},
		probe: liveProbe({
			trigger: "Previous session",
			selectors: { body: `${sessionDrawer} [data-slot='motion-crossfade']` },
			expect: (reduced) => ({
				body: {
					animation: reduced
						? null
						: {
								css: true,
								duration: 220,
								from: { o: "0", tf: "translateY(6px)" },
								to: { o: "1", tf: "translateY(0px)" },
							},
				},
			}),
		}),
	},
	"session-previous": {
		ms: 1200,
		boxAlign: true,
		hashi: {
			story: "components-motioncrossfade--session",
			track: {
				drawer: sessionDrawer,
				roll: `${sessionDrawer} [data-fixture='position']`,
				body: `${sessionDrawer} [data-slot='motion-crossfade']`,
			},
			setup: async (page) => {
				await click("Previous session")(page);
				await page.waitForTimeout(800);
			},
			action: after(28, 28, click("Next session")),
		},
	},
	"form-panel-in": {
		alignBy: "label",
		ms: 1200,
		boxAlign: true,
		hashi: {
			story: "components-motionpresence--form-panel",
			track: formTrack,
			action: after(45, 65, click("New bot")),
		},
		probe: liveProbe({
			reset: "Cancel",
			trigger: "New bot",
			selectors: { slot: formTrack.slot },
			// Under reduced motion the 24 px offset jumps and the fade keeps its timing, as in the prototype
			expect: (reduced) => ({
				slot: {
					animation: fadeIn(180),
					x: { from: 24, to: 0, ms: reduced ? 0 : 180 },
				},
			}),
		}),
	},
	"form-panel-out": {
		alignBy: "label",
		ms: 1200,
		boxAlign: true,
		hashi: {
			story: "components-motionpresence--form-panel",
			track: formTrack,
			setup: async (page) => {
				await click("New bot")(page);
				await page.waitForTimeout(900);
			},
			action: after(70, 77, click("Cancel")),
		},
		probe: liveProbe({
			reset: "New bot",
			trigger: "Cancel",
			selectors: { slot: formTrack.slot },
			expect: (reduced) => ({
				slot: {
					animation: fadeOut(140),
					x: { from: 0, to: 24, ms: reduced ? 0 : 140 },
				},
			}),
		}),
	},
	"press-feedback": {
		about:
			"Press feedback: a button sinks to 0.98, a pressable card to 0.99, and both return on release",
		ms: 1500,
		alignBy: "label",
		boxAlign: true,
		source: {
			state: "~bots/refunds:found/new-bot",
			track: {
				button: "form[data-kz='FormPanel'] button:text-is('Cancel')",
				card: "main ul > li:nth-child(1) > button",
			},
			setup: pointAtButton,
			action: pressBoth,
		},
		hashi: {
			story: "foundations-motion--press-feedback",
			track: { button: "[data-slot='button']", card: "[data-slot='card']" },
			setup: pointAtButton,
			action: pressBoth,
		},
	},
	"arrival-live-blocks": {
		about:
			"A live message settles in block by block, 70 ms apart, each rising 6 px out of a 4 px blur",
		ms: 1200,
		boxAlign: true,
		source: {
			state: arrivalFinishedLog,
			track: arrivalBlocks,
			action: (page) => page.keyboard.press("ArrowRight"),
		},
		hashi: {
			story: "components-motionarrival--blocks",
			track: arrivalHashiBlocks,
			action: arrivalPressReplay,
		},
		probe: arrivalLiveBlocksProbe,
	},
	"arrival-data-blocks": {
		about:
			"A live chart's bars draw out from the left at 200 ms + 60 ms per bar, inside the settling block",
		ms: 1500,
		alignBy: "label",
		boxAlign: true,
		source: {
			state: arrivalFinishedLog,
			track: arrivalSourceBars,
			action: (page) => page.keyboard.press("ArrowRight"),
		},
		hashi: {
			story: "components-motionarrival--blocks",
			track: arrivalHashiBars,
			action: arrivalPressReplay,
		},
	},
	"arrival-loaded": {
		about:
			"A loaded thread renders settled: the same message's chart, no entrance",
		ms: 1000,
		boxAlign: true,
		source: {
			state: `${arrivalFinishedLog}.cost-review:finished`,
			track: {
				figure: "main figure",
				bar0: "main figure .bg-sage",
			},
		},
		hashi: {
			story: "components-motionarrival--loaded",
			track: {
				figure: "[data-arrival] > :nth-child(3)",
				bar0: "[data-slot='motion-arrival-mark']:nth(0)",
			},
		},
	},
	"arrival-cascade": {
		about:
			"Rows that mount when a fold opens rise 6 px and fade in, 30 ms apart",
		ms: 1200,
		boxAlign: true,
		source: {
			state: "needs-you",
			reveal: "main button:has-text('Show 4 more')",
			track: {
				row0: ".kz-cascade > :nth-child(1)",
				row1: ".kz-cascade > :nth-child(2)",
				row2: ".kz-cascade > :nth-child(3)",
				row3: ".kz-cascade > :nth-child(4)",
			},
			action: (page) =>
				page.getByRole("button", { name: /Show 4 more/ }).click(),
		},
		hashi: {
			story: "components-motionarrival--rows",
			track: {
				row0: "[data-fold='replay'] [data-arrival] > :nth-child(1)",
				row1: "[data-fold='replay'] [data-arrival] > :nth-child(2)",
				row2: "[data-fold='replay'] [data-arrival] > :nth-child(3)",
				row3: "[data-fold='replay'] [data-arrival] > :nth-child(4)",
			},
			action: (page) =>
				page
					.locator("[data-fold='replay'] [data-slot='collapsible-trigger']")
					.click(),
		},
		probe: arrivalCascadeProbe,
	},
	"fold-replay-open": {
		ms: 1500,
		boxAlign: true,
		hashi: {
			story: "components-motionarrival--rows",
			track: arrivalReplayFold,
			action: (page) => page.locator(arrivalReplayFold.trigger).click(),
		},
	},
	"fold-replay-close": {
		alignBy: "label",
		ms: 1200,
		boxAlign: true,
		hashi: {
			story: "components-motionarrival--rows",
			track: arrivalReplayFold,
			setup: async (page) => {
				await page.locator(arrivalReplayFold.trigger).click();
				await page.waitForTimeout(900);
			},
			action: (page) => page.locator(arrivalReplayFold.trigger).click(),
		},
	},
	"fold-worklist-toggle": {
		alignBy: "label",
		ms: 1200,
		boxAlign: true,
		hashi: {
			story: "components-motionarrival--rows",
			track: {
				trigger: "[data-fold='steps'] [data-slot='collapsible-trigger']",
				list: "[data-fold='steps'] [data-slot='collapsible-content']",
				chevron: "[data-fold='steps'] [data-slot='collapsible-trigger'] svg",
			},
			action: (page) =>
				page
					.locator("[data-fold='steps'] [data-slot='collapsible-trigger']")
					.click(),
		},
		probe: arrivalWorklistProbe,
	},
	"step-drawer-close": {
		about: "Escape closes the step drawer; the thread reflows at once",
		ms: 1200,
		alignBy: "label",
		hashi: {
			story: pushStory("default"),
			track: {
				drawer: pushTrack.drawer,
				slot: pushTrack.slot,
				thread: "[data-fixture='thread']",
			},
			setup: pushWarm(pushEscape, pushClickRow),
			action: pushAt(150, pushEscape),
		},
	},
	"session-open": {
		about: "A session opens its drawer in the right slot",
		ms: 1200,
		alignBy: "label",
		hashi: {
			story: pushStory("right-panel"),
			track: { drawer: pushTrack.drawer, slot: pushTrack.slot },
			setup: pushWarm(pushClickRow, pushEscape),
			action: pushAt(110, pushClickRow),
		},
		probe: pushSessionProbe,
	},
	"panel-resize-drag": {
		about:
			"Dragging the outputs panel's edge 60 px widens it; the thread narrows with it",
		ms: 1200,
		alignBy: "label",
		hashi: {
			story: pushStory("resize-and-hide"),
			track: {
				panel: "[data-fixture='panel']",
				edge: pushTrack.edge,
				edgeLine: pushTrack.edgeLine,
				thread: "[data-fixture='thread']",
			},
			action: pushPacedDrag({
				id: "panel-resize-drag",
				dx: -60,
				steps: 12,
				label: "thread",
				hoverLabel: "edgeLine",
				startAt: 60,
			}),
		},
		probe: pushResizeProbe,
	},
	"panel-hide": {
		about: "Dragging the outputs panel's edge past its minimum hides it",
		ms: 1500,
		alignBy: "label",
		hashi: {
			story: pushStory("resize-and-hide"),
			track: {
				panel: "[data-fixture='panel']",
				slot: pushTrack.slot,
				thread: "[data-fixture='thread']",
				edge: pushTrack.edge,
			},
			action: pushPacedDrag({
				id: "panel-hide",
				dx: 600,
				steps: 30,
				label: "thread",
				startAt: 125,
				// 20 px a step: steps 5 and 6 stop at the 360 px minimum, step 7 passes the collapse slack
				changes: [1, 2, 3, 4, 7],
			}),
		},
		probe: pushHideProbe,
	},
	"dag-glide": {
		about:
			"Opening a step narrows the canvas and the graph glides to center it",
		ms: 1200,
		alignBy: "label",
		hashi: {
			story: pushStory("canvas"),
			track: {
				viewport: "[data-fixture='viewport']",
				node: "[aria-label='Open step load_customers']",
				drawer: pushTrack.drawer,
				canvas: "[data-fixture='canvas']",
			},
			setup: pushWarm(pushOpenLoad, pushEscape),
			action: pushOpenLoad,
		},
		probe: pushCenteredProbe("load_customers"),
	},
	"dag-glide-close": {
		about:
			"Closing the step glides the graph back to the middle of the wider canvas",
		ms: 1200,
		alignBy: "label",
		hashi: {
			story: pushStory("canvas"),
			track: {
				viewport: "[data-fixture='viewport']",
				node: "[aria-label='Open step score_customers']",
				canvas: "[data-fixture='canvas']",
			},
			setup: async (page) => {
				await page.locator("[aria-label='Open step score_customers']").click();
				await page.waitForTimeout(900);
			},
			action: pushEscape,
		},
		probe: pushCenteredProbe("score_customers"),
	},
	// Orb: source-sized fixtures in the Orb stories. Loops run in CSS, so the settled frame and the loop
	// probe judge them
	"orb-idle": {
		ms: 3000,
		boxAlign: true,
		hashi: {
			story: "components-orb--home-card",
			track: orbTrack("article[data-orb-host]"),
		},
		probe: orbLoopProbe(["orb-drift", "orb-grain"]),
	},
	"orb-working": {
		ms: 3000,
		boxAlign: true,
		hashi: {
			story: "components-orb--header-working",
			track: orbTrack("main header >"),
		},
		probe: orbLoopProbe([
			"orb-spin",
			"orb-core",
			"orb-wobble",
			"orb-band",
			"orb-drift",
			"orb-grain",
		]),
	},
	"orb-success": {
		ms: 2200,
		boxAlign: true,
		hashi: {
			story: "components-orb--header-merge",
			track: orbTrack("main header >"),
			action: click("Merge"),
		},
		// The reference's reduced orb.flood selector lost its header prefix on the mask-image branch and tracked
		// another orb on the source page, so only the probe judges the reduced flood
		ignore: { reduced: ["orb.flood"] },
		probe: orbSuccessProbe,
	},
	// Tooltip: the Replay story's Show outputs button, at the source's 300 ms delay
	"tooltip-in": {
		ms: 1000,
		boxAlign: true,
		// Radix places the popup in one opacity-0 frame at its unscaled width before the scale-in starts
		alignAt: "settled",
		hashi: {
			story: "primitives-tooltip--replay",
			track: { tip: "[data-slot='tooltip-content']" },
			action: (page) =>
				page.getByRole("button", { name: "Show outputs" }).hover(),
		},
		probe: tooltipProbe,
	},
	"tooltip-out": {
		ms: 1000,
		boxAlign: true,
		hashi: {
			story: "primitives-tooltip--replay",
			track: { tip: "[data-slot='tooltip-content']" },
			setup: async (page) => {
				await page.getByRole("button", { name: "Show outputs" }).hover();
				await page.waitForTimeout(800);
			},
			action: (page) => page.mouse.move(600, 600),
		},
		probe: tooltipProbe,
	},
	// Toast: Kaizen's mount of the shared Toaster, in the Toaster stories
	toast: {
		ms: 7400,
		boxAlign: true,
		// Sonner mounts the toast for one opacity-0 frame at its resting offset before it lifts in; under reduced motion
		// a light fixture can skip that frame
		alignAt: "settled",
		hashi: {
			story: "primitives-toaster--kaizen-replay",
			track: {
				toast: "[data-sonner-toast]",
				// Sonner mounts a region per position; Kaizen's toasts live in the bottom-left one
				toaster: "[data-sonner-toaster][data-x-position='left']",
			},
			action: click("Copy as Markdown"),
		},
		probe: toastProbe,
	},
	// Animated label: the source-sized chat header in the MotionLabel stories
	"status-pill-relabel": {
		ms: 1500,
		boxAlign: true,
		hashi: {
			story: "components-motionlabel--header-relabel",
			track: {
				pill: "main header [data-slot='motion-label']",
				pillLabel: "main header [data-slot='motion-label-text']",
				title: "main header h1",
				...orbTrack("main header >"),
			},
			action: (page) => page.keyboard.press("ArrowRight"),
		},
		probe: motionLabelProbe,
	},
	// Rolling numbers: the source-sized Flag fixture in the RollingNumber stories
	"rolling-number": {
		ms: 2600,
		boxAlign: true,
		// The prototype's flag stalls long enough that its first render already holds the digits at rest; Hashi rolls
		// them in from the start position, so they are anchored on their settled box
		alignAt: "settled",
		hashi: {
			story: "components-rollingnumber--flag",
			track: {
				number: "main span[data-slot='rolling-number']",
				digits: "main [data-slot='rolling-number'] span.inline-block > span",
				reply: "main :text('Updated the total')",
			},
			action: click("Flag"),
		},
		probe: rollingNumberProbe,
	},
	// Glide highlight: the source-sized sidebar fixture in the GlideHighlight stories
	"sidebar-glide": {
		ms: 900,
		boxAlign: true,
		hashi: {
			story: "components-glidehighlight--sidebar-glide",
			track: {
				highlight: "main [data-slot='glide-highlight-layer']",
				row0: "[data-glide-row]:nth(0)",
				row2: "[data-glide-row]:nth(2)",
			},
			setup: async (page) => {
				await page.locator("[data-glide-row]").nth(0).hover();
				await page.waitForTimeout(500);
			},
			action: (page) => page.locator("[data-glide-row]").nth(2).hover(),
		},
		probe: glideHighlightProbe,
	},
};

// Frame-time fixtures: stories with a replay control but no prototype trace, so only `motion.mjs frames` applies to them
async function pressReplay(page) {
	await page.locator("[data-slot='button']", { hasText: "Replay" }).click();
}

export const frameFixtures = {
	"elapsed-time-tick": {
		about:
			"The running clock ticks from 58 s past a minute on a replay clock; the prototype's clock is a plain text update",
		ms: 4000,
		hashi: {
			story: "components-elapsedtime--rollover",
			track: { clock: "[data-slot='elapsed-time']" },
			action: pressReplay,
		},
	},
	"tokens-replay": {
		about: "Every duration, ease and stagger replayed through its CSS twin",
		ms: 1500,
		hashi: {
			story: "foundations-motion--tokens-replay",
			track: { sample: "[data-slot='motion-sample']" },
			action: pressReplay,
		},
	},
	"dependency-replay": {
		about:
			"A lazily loaded motion/react sample on spring.settle beside a plain Button",
		ms: 1500,
		hashi: {
			story: "foundations-motion--dependency-replay",
			track: { sample: "[data-slot='motion-sample']" },
			setup: async (page) => {
				await page.waitForSelector("[data-slot='motion-sample']");
			},
			action: pressReplay,
		},
	},
};

// Traces whose repeat-capture noise is too high for a trajectory envelope: they are judged on the settled frame
// with the floor envelope, plus the entry's named element probe
export const highNoise = new Set([
	"toast--reduced",
	"verdict-open",
	"merge-chip",
	// The merge mounts the chip, the flood and the relabel in one frame, which Hashi paints 34-40 ms late, so its first
	// sample lands mid-fade; the prototype stalls 120 ms at the same click
	"merge-chip--reduced",
	// The flag's stall batches the prototype's start frame away, so its digits first appear at rest; Hashi paints the
	// start frame, which shows the old digit in place, so the pixels match
	"rolling-number--reduced",
	// The prototype stalls 49 ms at the second press, and Hashi's second press lands up to 40 ms either side of it
	// between runs, so the retarget point moves by several frames; both snap back to the start and roll again
	"rapid-number-retarget",
	"rapid-number-retarget--reduced",
	"dag-glide",
	"dag-glide--reduced",
	"dag-glide-close",
	"dag-glide-close--reduced",
	// The reference stalls the main thread for 33 ms or more where these labels start, so the ±17 ms compare meets
	// stale samples; their probes read the live timing instead
	"home-to-chat",
	"home-to-chat--reduced",
	"session-next",
	"session-next--reduced",
	"form-panel-in",
	"form-panel-in--reduced",
	"form-panel-out",
	"form-panel-out--reduced",
	"motion-retarget",
	"motion-retarget--reduced",
	"verdict-answer",
	"step-drawer-open--reduced",
	"fold-worklist-toggle--reduced",
	"arrival-cascade",
	"arrival-live-blocks",
	// The prototype stalls 38-94 ms between these labels' first change and their first animated frame
	"session-open",
	"session-open--reduced",
	"panel-resize-drag",
	"panel-resize-drag--reduced",
	"panel-hide",
	"panel-hide--reduced",
	"orb-idle",
	"orb-idle--reduced",
	"orb-working",
	"orb-working--reduced",
	"orb-success",
	"orb-success--reduced",
	"status-pill-relabel",
	"status-pill-relabel--reduced",
	// Under reduced motion both popups spend their first frame invisible at a placement box (the source's at .97,
	// Hashi's at its unscaled width); the fade runs on the settled box, which the probe and settled frame check
	"tooltip-in--reduced",
	// The prototype stalls 73 ms on the flag, so its first reply samples cannot time the rise's start
	"rolling-number",
]);
