#!/usr/bin/env node
// Normalize a raw brand SVG to the hashi service-logo contract:
// 24x24 root, ink scaled so the dominant side is 20px, centered at (12,12),
// proportions preserved, colors untouched.
//
// Usage: node normalize-service-logo.mjs <raw.svg> <slug> [--force] [--preview <out.png>] [--out-dir <dir>]

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { Resvg } from "@resvg/resvg-js";
import {
	CANVAS,
	CENTER,
	DOMINANT_SIZE,
	checkContract,
	measureInk,
} from "./lib/logo-contract.mjs";

const usage =
	"Usage: normalize-service-logo.mjs <raw.svg> <slug> [--force] [--preview <out.png>] [--out-dir <dir>]";
let values, positionals;
try {
	({ values, positionals } = parseArgs({
		args: process.argv.slice(2),
		options: {
			force: { type: "boolean" },
			preview: { type: "string" },
			"out-dir": { type: "string" },
		},
		allowPositionals: true,
	}));
} catch (err) {
	console.error(err.message);
	console.error(usage);
	process.exit(1);
}
const [rawPath, slug] = positionals;
if (!rawPath || !slug) {
	console.error(usage);
	process.exit(1);
}
if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
	console.error(`Slug "${slug}" must be lowercase alphanumeric with hyphens.`);
	process.exit(1);
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const outDir = values["out-dir"]
	? resolve(values["out-dir"])
	: resolve(scriptDir, "../assets/service-logos");
const outPath = join(outDir, `${slug}.svg`);
if (existsSync(outPath) && !values.force) {
	console.error(`${outPath} already exists. Use --force to overwrite.`);
	process.exit(1);
}

const raw = readFileSync(resolve(rawPath), "utf8");

// Guards for content resvg cannot faithfully measure or Figma cannot import cleanly.
if (/<foreignObject[\s>]/i.test(raw)) {
	console.error(
		"SVG contains <foreignObject>; cannot normalize. Find a plain vector variant."
	);
	process.exit(1);
}
for (const [re, msg] of [
	[
		/<text[\s>]/i,
		"contains <text>: resvg needs fonts and Figma import is unreliable; prefer an outlined variant",
	],
	[
		/<image[\s>]/i,
		"contains <image>: embedded raster, prefer a pure vector variant",
	],
	[
		/vector-effect="non-scaling-stroke"/i,
		"uses non-scaling-stroke: stroke width will not scale with the mark",
	],
	[
		/currentColor/i,
		"uses currentColor: Figma imports it as black; bake literal colors first",
	],
]) {
	if (re.test(raw)) console.warn(`WARN: ${msg}`);
}

// Take the first <svg ...> open tag and the content up to the final </svg>.
const openMatch = raw.match(/<svg\b[^>]*>/i);
const closeIdx = raw.lastIndexOf("</svg>");
if (!openMatch || closeIdx === -1) {
	console.error("Could not find a single <svg>...</svg> root.");
	process.exit(1);
}
const openTag = openMatch[0];
const inner = raw.slice(openMatch.index + openTag.length, closeIdx).trim();

const attr = (name) => {
	const m = openTag.match(
		// Backreference the opening quote: a double-quoted value may legitimately
		// contain an apostrophe (style="font-family:'Foo'"), and vice versa.
		new RegExp(`(?:^|\\s)${name}\\s*=\\s*(["'])(.*?)\\1`, "i")
	);
	return m ? m[2] : null;
};

// User-space box: viewBox wins; else numeric width/height.
let minX, minY, vbW, vbH;
const viewBox = attr("viewBox");
if (viewBox) {
	[minX, minY, vbW, vbH] = viewBox
		.trim()
		.split(/[\s,]+/)
		.map(Number);
} else {
	const num = (v) => (v && /^[\d.]+(px)?$/.test(v) ? parseFloat(v) : NaN);
	minX = 0;
	minY = 0;
	vbW = num(attr("width"));
	vbH = num(attr("height"));
}
if (![minX, minY, vbW, vbH].every(Number.isFinite) || vbW <= 0 || vbH <= 0) {
	console.error(
		"SVG has no usable viewBox or numeric width/height; cannot establish user space."
	);
	process.exit(1);
}

const xlink = /xmlns:xlink=/.test(openTag)
	? ' xmlns:xlink="http://www.w3.org/1999/xlink"'
	: "";
// Presentation attrs on the root would be lost when we replace it; carry them onto the wrapper g.
// Our contract root is fill="none", but SVG's default fill is black - so when the raw root had
// no fill of its own, elements without a fill attr relied on that default. Restore it on the g,
// otherwise those shapes vanish (devicon marks commonly omit fill on black shapes).
let carried = [
	"fill",
	"stroke",
	"stroke-width",
	"style",
	"fill-rule",
	"clip-rule",
]
	.map((n) => {
		const v = attr(n);
		return v !== null && !(n === "fill" && v === "none") ? ` ${n}="${v}"` : "";
	})
	.join("");
if (attr("fill") === null) carried += ' fill="#000"';

// Measure rendered ink at scale 1 (canvas == viewBox units).
const measureSvg = `<svg xmlns="http://www.w3.org/2000/svg"${xlink} width="${vbW}" height="${vbH}" viewBox="${minX} ${minY} ${vbW} ${vbH}">${inner}</svg>`;
const bbox = measureInk(measureSvg, vbW);
if (!bbox || bbox.width <= 0 || bbox.height <= 0) {
	console.error("Could not measure ink bbox (empty render).");
	process.exit(1);
}
const ux = bbox.x + minX;
const uy = bbox.y + minY;
const { width: bw, height: bh } = bbox;

const round = (n) => Math.round(n * 10000) / 10000;
const s = round(DOMINANT_SIZE / Math.max(bw, bh));
const tx = round(CENTER - s * (ux + bw / 2));
const ty = round(CENTER - s * (uy + bh / 2));

const output = `<svg width="${CANVAS}" height="${CANVAS}" viewBox="0 0 ${CANVAS} ${CANVAS}" fill="none" xmlns="http://www.w3.org/2000/svg"${xlink}>
<g transform="translate(${tx} ${ty}) scale(${s})"${carried}>
${inner}
</g>
</svg>
`;

// Self-verify against the shared contract: dominant side 20 +/- 0.1, centered on (12,12) +/- 0.1.
const { ok, dominant, cx, cy } = checkContract(output);
if (dominant === null) {
	console.error("Self-check failed: normalized SVG renders empty.");
	process.exit(1);
}
if (!ok) {
	console.error(
		`Self-check failed: dominant=${dominant.toFixed(3)} center=(${cx.toFixed(3)}, ${cy.toFixed(3)}); expected ${DOMINANT_SIZE} at (${CENTER}, ${CENTER}).`
	);
	process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, output);

const preview = values.preview;
if (preview) {
	const png = new Resvg(output, {
		fitTo: { mode: "width", value: 96 },
		background: "#f5f5f5",
	})
		.render()
		.asPng();
	writeFileSync(resolve(preview), png);
}

console.log(
	JSON.stringify(
		{
			slug,
			out: outPath,
			sourceBox: { minX, minY, w: vbW, h: vbH },
			ink: { x: round(ux), y: round(uy), w: round(bw), h: round(bh) },
			transform: { s, tx, ty },
			verified: { dominant: round(dominant), cx: round(cx), cy: round(cy) },
		},
		null,
		2
	)
);
