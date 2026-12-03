// Bundle check for the motion dependency: builds small consumer apps against @zenml/hashi with a production Vite build
// (same plugins and optimizer settings for every fixture and every run) and reads the module graph of each output
// chunk. Hashi itself is source-only, so its own build proves nothing about tree shaking; these fixtures are the
// consumer builds that do.
//
// Usage (prints one PASS/FAIL line per check, exits 1 if any fails):
//   node bundle.mjs [--out <json>] [--before <json>]
//
// Fixtures (scripts/motion/bundle):
//   plain-button  a Hashi Button and nothing else
//   css-only      Hashi's stylesheet and the CSS twins, no JS motion
//   tokens-only   values from @zenml/hashi/lib/motion applied as inline CSS
//   animated      a Button with a lazily loaded motion/react sample beside it
// The first three must contain no motion runtime module in any chunk. The animated entry chunk must not either; its
// lazy chunk must, which also proves the detection sees the runtime when it is there. With --before, the first three
// must match the earlier run byte for byte, and every fixture reports its raw and gzip delta.
import * as fs from "fs";
import { createRequire } from "module";
import * as path from "path";
import { fileURLToPath } from "url";
import { gzipSync } from "zlib";

const here = path.dirname(fileURLToPath(import.meta.url));
const hashi = path.resolve(here, "../..");
const fixtures = path.join(here, "bundle");
const require = createRequire(path.join(hashi, "package.json"));
const { build } = await import(require.resolve("vite"));
const react = (await import(require.resolve("@vitejs/plugin-react"))).default;
const tailwindcss = (await import(require.resolve("@tailwindcss/vite")))
	.default;

// motion re-exports framer-motion, which builds on motion-dom and motion-utils: any of them means the runtime is in
const runtime =
	/[\\/]node_modules[\\/](?:\.pnpm[\\/][^\\/]+[\\/]node_modules[\\/])?(motion|framer-motion|motion-dom|motion-utils)[\\/]/;

const args = process.argv.slice(2);
const flag = (name) => {
	const at = args.indexOf(name);
	return at === -1 ? undefined : args[at + 1];
};

let status = 0;
const report = (verdict, line) => {
	console.log(`${verdict} ${line}`);
	if (verdict !== "PASS") status = 1;
};

const bytes = (text) => {
	const buffer = Buffer.from(text);
	return { raw: buffer.length, gzip: gzipSync(buffer, { level: 9 }).length };
};

async function bundle(name) {
	const result = await build({
		configFile: false,
		root: hashi,
		logLevel: "silent",
		mode: "production",
		plugins: [react(), tailwindcss()],
		build: {
			write: false,
			emptyOutDir: false,
			rollupOptions: { input: path.join(fixtures, `${name}.tsx`) },
		},
	});
	const outputs = (Array.isArray(result) ? result : [result]).flatMap(
		(r) => r.output
	);
	const chunks = outputs
		.filter((o) => o.type === "chunk")
		.map((chunk) => {
			const motion = chunk.moduleIds.filter((id) => runtime.test(id));
			return {
				file: chunk.fileName,
				entry: chunk.isEntry,
				lazy: chunk.isDynamicEntry,
				modules: chunk.moduleIds.length,
				motion: motion.length,
				motionPackages: [
					...new Set(motion.map((id) => id.match(runtime)[1])),
				].sort(),
				...bytes(chunk.code),
			};
		});
	const css = outputs
		.filter((o) => o.type === "asset" && o.fileName.endsWith(".css"))
		.map((asset) => ({ file: asset.fileName, ...bytes(asset.source) }));
	return { chunks, css };
}

const total = (list) =>
	list.reduce((sum, c) => ({ raw: sum.raw + c.raw, gzip: sum.gzip + c.gzip }), {
		raw: 0,
		gzip: 0,
	});
const sizes = (s) => `raw ${s.raw} B, gzip ${s.gzip} B`;
const delta = (now, was) =>
	was
		? ` (before ${sizes(was)}; delta raw ${now.raw - was.raw} B, gzip ${now.gzip - was.gzip} B)`
		: "";

let version = null;
try {
	version = require("motion/package.json").version;
} catch {
	// Not installed yet: the before run records the fixtures that do not need it
}
console.log(`motion resolved from @zenml/hashi: ${version ?? "not installed"}`);

const before = flag("--before")
	? JSON.parse(fs.readFileSync(flag("--before"), "utf8"))
	: null;
const results = { motion: version, fixtures: {} };

for (const name of ["plain-button", "css-only", "tokens-only"]) {
	const { chunks, css } = await bundle(name);
	results.fixtures[name] = { chunks, css };
	const js = total(chunks);
	const styles = total(css);
	const was = before?.fixtures[name];
	const wasJs = was && total(was.chunks);
	const wasCss = was && total(was.css);
	const problems = [];
	const leaked = chunks.filter((c) => c.motion > 0);
	if (leaked.length)
		problems.push(
			`motion modules in ${leaked.map((c) => `${c.file} (${c.motionPackages.join(", ")})`).join(", ")}`
		);
	if (was && (js.raw !== wasJs.raw || styles.raw !== wasCss.raw))
		problems.push("output changed from the before run");
	report(
		problems.length ? "FAIL" : "PASS",
		`bundle ${name}: ${chunks.length} JS chunk(s), ${chunks.reduce((n, c) => n + c.modules, 0)} modules, ${leaked.length ? "motion runtime present" : "no motion runtime"}; JS ${sizes(js)}${delta(js, wasJs)}${css.length ? `; CSS ${sizes(styles)}${delta(styles, wasCss)}` : ""}${problems.length ? ` — ${problems.join("; ")}` : ""}`
	);
}

if (!version) {
	report("FAIL", "bundle animated: motion is not resolvable from @zenml/hashi");
} else {
	const { chunks, css } = await bundle("animated");
	results.fixtures.animated = { chunks, css };
	const entry = chunks.filter((c) => c.entry);
	const lazy = chunks.filter((c) => !c.entry);
	const problems = [];
	if (entry.some((c) => c.motion > 0))
		problems.push("entry chunk contains motion modules");
	if (!lazy.some((c) => c.motion > 0))
		problems.push("no lazy chunk contains the motion runtime");
	const entrySize = total(entry);
	const lazySize = total(lazy);
	const plain = total(results.fixtures["plain-button"].chunks);
	const motionModules = lazy.reduce((n, c) => n + c.motion, 0);
	const packages = [...new Set(lazy.flatMap((c) => c.motionPackages))].sort();
	report(
		problems.length ? "FAIL" : "PASS",
		`bundle animated: entry ${sizes(entrySize)} without motion (plain-button ${sizes(plain)}; delta raw ${entrySize.raw - plain.raw} B, gzip ${entrySize.gzip - plain.gzip} B); lazy chunk ${sizes(lazySize)} with ${motionModules} motion modules (${packages.join(", ")})${problems.length ? ` — ${problems.join("; ")}` : ""}`
	);
}

if (flag("--out")) {
	fs.mkdirSync(path.dirname(path.resolve(flag("--out"))), { recursive: true });
	fs.writeFileSync(flag("--out"), `${JSON.stringify(results, null, "\t")}\n`);
}
process.exit(status);
