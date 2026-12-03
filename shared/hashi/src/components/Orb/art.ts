// The resting frames of BotIcons dir-01, rebuilt from the hue ramps so React draws the same SVG as the
// exports in src/assets/orbs. Geometry is copied from those files; colors are the same oklab ramp mixes
// the exporter sampled into gradient stops.
import { onSolid, type Oklch, ramps } from "./palette";

export type OrbHue =
	| "sage"
	| "peach"
	| "ochre"
	| "teal"
	| "cyan"
	| "dusk"
	| "stone";
export type OrbState = "default" | "working" | "success";
export type OrbArt = 16 | 24 | 40;
/** Light draws the exported frames; dark is the "Deep" set for dark grounds */
export type OrbTone = "light" | "dark";

/** Each size has its own drawing; pick the closest so small orbs keep their detail */
export function artFor(size: number): OrbArt {
	if (size <= 16) return 16;
	if (size <= 28) return 24;
	return 40;
}

interface Geometry {
	/** Orb radius in the 24 viewBox */
	r: number;
	fill: { cx: number; cy: number; r: number };
	core: { cx: number; cy: number; r: number };
	blur: { x: number; size: number };
	band: {
		x1: number;
		y1: number;
		x2: number;
		y2: number;
		x: number;
		y: number;
	};
	eye: { dx: number; r: number };
	check: number;
}

// Small art (16 and 24) is the shader's simplified variant: bigger orb, bigger eyes, thicker check.
const geometry: Record<OrbArt, Geometry> = {
	16: {
		r: 11.0625,
		fill: { cx: 8.46, cy: 7.133, r: 21.61 },
		core: { cx: 14.213, cy: 14.655, r: 19.089 },
		blur: { x: -43.313, size: 110.625 },
		band: { x1: -0.158, y1: 8.493, x2: 26.016, y2: 15.507, x: 1.867, y: 0.938 },
		eye: { dx: 3.6, r: 1.45 },
		check: 2.5,
	},
	24: {
		r: 11.046875,
		fill: { cx: 8.465, cy: 7.139, r: 21.58 },
		core: { cx: 14.209, cy: 14.651, r: 19.062 },
		blur: { x: -43.234, size: 110.469 },
		band: { x1: -0.141, y1: 8.498, x2: 25.997, y2: 15.502, x: 1.881, y: 0.953 },
		eye: { dx: 3.6, r: 1.45 },
		check: 2.5,
	},
	40: {
		r: 10.0875,
		fill: { cx: 8.772, cy: 7.562, r: 19.706 },
		core: { cx: 14.018, cy: 14.421, r: 17.407 },
		blur: { x: -38.438, size: 100.875 },
		band: { x1: 0.914, y1: 8.802, x2: 24.781, y2: 15.198, x: 2.76, y: 1.912 },
		eye: { dx: 3.3, r: 0.95 },
		check: 1.7,
	},
};

/** The swirl's resting angle in the exports; live loops rotate from here */
export const swirlAngle = 107.9;
/** How far the hover glow reaches past the edge, in viewBox units */
export const glowReach = 1.2;
export const checkPath = "M8.1 12.3 L10.7 14.9 L15.9 9.5";

export interface Stop {
	offset: number;
	color: string;
	opacity?: number;
}

export interface Art {
	geo: Geometry;
	/** Resting orb: 50 → 100 → 200 → 300, lit from the top left */
	fill: Stop[];
	/** Working core, 500 fading out through 400 */
	core: Stop[];
	/** Working highlight across the orb, frozen where the export caught it */
	band: Stop[];
	/** Success disc: 700 lifted toward white, then sunk toward 900 */
	solid: Stop[];
	/** Working field: a conic 200 → 50 → 300 → 100 → 400 → 200 cut into wedges */
	wedges: { d: string; color: string }[];
	eye: string;
	check: string;
	/** Hover (dir-01 fallback `.fb-hover`): the middle pales from 50 to 100 */
	hoverLight: Stop[];
	/** Hover rim light in 50, the shader's smoothstep ring just inside the edge */
	rim: Stop[];
	/** Hover glow in 300 just outside the edge, falling off like the shader's exp(-20d) */
	glow: Stop[];
	/** Live grain-gradient texture: pale and deep patches drifting over the fill */
	mottle: { light: string; deep: string };
}

type Lab = [number, number, number];

function toGamma(linear: number): number {
	const c =
		linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
	return Math.round(Math.min(1, Math.max(0, c)) * 255);
}

function toLab([L, C, h]: Oklch): Lab {
	const radians = (h * Math.PI) / 180;
	return [L, C * Math.cos(radians), C * Math.sin(radians)];
}

function labToHex([L, A, B]: Lab): string {
	const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
	const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
	const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
	const r = toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
	const g = toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
	const b = toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
	return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0").toUpperCase()}`;
}

function mixLab(a: Lab, b: Lab, t: number): Lab {
	return [
		a[0] + (b[0] - a[0]) * t,
		a[1] + (b[1] - a[1]) * t,
		a[2] + (b[2] - a[2]) * t,
	];
}

const round = (value: number, digits: number) => Number(value.toFixed(digits));

/** Samples an oklab gradient into SVG stops, which interpolate in sRGB */
function sample(keys: { offset: number; color: Lab }[], steps = 6): Stop[] {
	const stops: Stop[] = [];
	keys.forEach((key, index) => {
		const next = keys[index + 1];
		if (!next) {
			stops.push({ offset: key.offset, color: labToHex(key.color) });
			return;
		}
		for (let step = 0; step < steps; step++) {
			const t = step / steps;
			stops.push({
				offset: round(key.offset + (next.offset - key.offset) * t, 4),
				color: labToHex(mixLab(key.color, next.color, t)),
			});
		}
	});
	return stops;
}

const wedgeCount = 90;
// Wedges overshoot the orb by 2% so the blur never shows their outer edge
/** Each wedge reaches back over its neighbor so antialiasing leaves no seams */
const wedgeOverlap = 0.6;

function wedgePaths(radius: number): string[] {
	const point = (degrees: number) => {
		const radians = (degrees * Math.PI) / 180;
		return `${round(12 + radius * Math.sin(radians), 3)} ${round(12 - radius * Math.cos(radians), 3)}`;
	};
	const step = 360 / wedgeCount;
	return Array.from({ length: wedgeCount }, (_, index) => {
		const start = index * step;
		return `M12 12L${point(start - wedgeOverlap)}A${round(radius, 3)} ${round(radius, 3)} 0 0 1 ${point(start + step)}Z`;
	});
}

function conic(colors: Lab[], t: number): string {
	const span = colors.length - 1;
	const index = Math.min(span - 1, Math.floor(t * span));
	const from = colors[index];
	const to = colors[index + 1];
	return from && to ? labToHex(mixLab(from, to, t * span - index)) : "";
}

const cache = new Map<string, Art>();

// Which ramp stop each role takes. Dark ("Deep") moves the body four to five
// stops down the ramp for a rich orb on dark grounds, lights the eyes and the
// done disc, and draws the check dark. Hover and the live mottle have no dark
// drawing yet; they follow the body's shift.
const roles = {
	light: {
		fill: [0, 1, 2, 3],
		core: [5, 4],
		band: 0,
		solid: { base: 7, lift: 0.18, sink: 9, sinkBy: 0.38 },
		conic: [2, 0, 3, 1, 4, 2],
		eye: 9,
		check: "white",
		hover: [0, 1],
		rim: 0,
		glow: 3,
		mottle: [0, 3],
	},
	dark: {
		fill: [5, 6, 7, 8],
		core: [3, 4],
		band: 2,
		solid: { base: 3, lift: 0.18, sink: 5, sinkBy: 0.3 },
		conic: [6, 4, 7, 5, 8, 6],
		eye: 1,
		check: 9,
		hover: [4, 5],
		rim: 2,
		glow: 3,
		mottle: [4, 8],
	},
} as const;

export function artData(
	hue: OrbHue,
	art: OrbArt,
	tone: OrbTone = "light"
): Art {
	const cacheKey = `${hue}-${art}-${tone}`;
	const cached = cache.get(cacheKey);
	if (cached) return cached;
	const c = ramps[hue].map(toLab) as Lab[];
	const at = (index: number) => c[index] as Lab;
	const hex = (index: number) => labToHex(at(index));
	const white = toLab(onSolid);
	const role = roles[tone];
	const geo = geometry[art];
	const conicStops = role.conic.map(at);
	const step = 360 / wedgeCount;
	const [f0, f1, f2, f3] = role.fill;
	const [core0, core1] = role.core;
	const { base, lift, sink, sinkBy } = role.solid;
	const [hover0, hover1] = role.hover;
	const data: Art = {
		geo,
		fill: sample([
			{ offset: 0, color: at(f0) },
			{ offset: 0.36, color: at(f1) },
			{ offset: 0.7, color: at(f2) },
			{ offset: 1, color: at(f3) },
		]),
		core: [
			...sample([
				{ offset: 0, color: at(core0) },
				{ offset: 0.14, color: at(core1) },
			]),
			{ offset: 0.38, color: hex(core1), opacity: 0 },
		],
		band: [
			{ offset: 0.4, color: hex(role.band), opacity: 0 },
			{ offset: 0.5, color: hex(role.band) },
			{ offset: 0.6, color: hex(role.band), opacity: 0 },
		],
		solid: sample([
			{ offset: 0, color: mixLab(at(base), white, lift) },
			{ offset: 0.45, color: at(base) },
			{ offset: 1, color: mixLab(at(base), at(sink), sinkBy) },
		]),
		wedges: wedgePaths(geo.r * 1.02).map((d, index) => ({
			d,
			color: conic(conicStops, (index * step + step / 2) / 360),
		})),
		eye: hex(role.eye),
		check: role.check === "white" ? labToHex(white) : hex(role.check),
		hoverLight: [
			...sample([
				{ offset: 0, color: at(hover0) },
				{ offset: 0.46, color: at(hover1) },
			]),
			{ offset: 0.72, color: hex(hover1), opacity: 0 },
		],
		rim: [
			{ offset: 0.7, color: hex(role.rim), opacity: 0 },
			{ offset: 0.83, color: hex(role.rim), opacity: 0.4 },
			{ offset: 0.96, color: hex(role.rim), opacity: 0.8 },
			{ offset: 0.985, color: hex(role.rim), opacity: 0.8 },
			{ offset: 1, color: hex(role.rim), opacity: 0.49 },
		],
		glow: [0, 0.3, 0.6, 1.2].map((distance) => ({
			offset: round((geo.r + distance) / (geo.r + glowReach), 4),
			color: hex(role.glow),
			opacity:
				distance === glowReach ? 0 : round(0.4 * Math.exp(-distance / 0.6), 3),
		})),
		mottle: { light: hex(role.mottle[0]), deep: hex(role.mottle[1]) },
	};
	cache.set(cacheKey, data);
	return data;
}
