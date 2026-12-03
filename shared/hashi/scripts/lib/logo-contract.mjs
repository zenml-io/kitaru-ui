// The hashi service-logo contract, in one place: ink scaled so the dominant side
// is 20px, centered at (12,12) inside a 24x24 root.
// Shared by the authoring script and the asset test so both measure the same thing.

import { Resvg } from "@resvg/resvg-js";

export const DOMINANT_SIZE = 20;
export const CENTER = 12;
export const TOLERANCE = 0.1;
export const CANVAS = 24;

// Ink is measured off the rendered raster, not off resvg's getBBox(). getBBox()
// reports the geometry as authored, before <mask>, <clipPath> and <filter> crop
// it, so a mark that draws smaller than it is drawn measures too large and gets
// scaled down to compensate. tensorflow.svg is masked down from 21.1 to 20.0
// user units; measuring it by geometry shrank the visible mark by 5%. 25 of the
// committed assets are masked or clipped. Rasterising costs about the same as
// getBBox (resvg's parse dominates either way), so there is no fast path worth
// branching for: always measure what actually renders.
const MEASURE_WIDTH = 960; // 40x the 24px canvas; quantisation ~0.025 units
const ALPHA_FLOOR = 8; // ignore near-transparent antialiasing fringe

// Rendered ink of an SVG string, or null when nothing renders. `userWidth` is the
// width of the SVG's own user space, so the authoring script can measure a raw mark
// in its source coordinates; committed assets are already on the 24-unit canvas.
export function measureInk(svgString, userWidth = CANVAS) {
	const image = new Resvg(svgString, {
		fitTo: { mode: "width", value: MEASURE_WIDTH },
	}).render();
	const { width, height, pixels } = image;
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -1;
	let maxY = -1;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (pixels[(y * width + x) * 4 + 3] <= ALPHA_FLOOR) continue;
			if (x < minX) minX = x;
			if (x > maxX) maxX = x;
			if (y < minY) minY = y;
			if (y > maxY) maxY = y;
		}
	}
	if (maxX < 0) return null;

	const unit = userWidth / width; // device pixels back to user units
	const inkWidth = (maxX - minX + 1) * unit;
	const inkHeight = (maxY - minY + 1) * unit;
	return {
		dominant: Math.max(inkWidth, inkHeight),
		cx: minX * unit + inkWidth / 2,
		cy: minY * unit + inkHeight / 2,
		x: minX * unit,
		y: minY * unit,
		width: inkWidth,
		height: inkHeight,
	};
}

// { ok, dominant, cx, cy }; ok is false and the measurements are null on an empty render.
export function checkContract(svgString) {
	const ink = measureInk(svgString);
	if (!ink) return { ok: false, dominant: null, cx: null, cy: null };
	const ok =
		Math.abs(ink.dominant - DOMINANT_SIZE) <= TOLERANCE &&
		Math.abs(ink.cx - CENTER) <= TOLERANCE &&
		Math.abs(ink.cy - CENTER) <= TOLERANCE;
	return { ok, ...ink };
}
