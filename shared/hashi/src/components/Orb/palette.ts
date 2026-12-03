// Hue ramps from BotIcons (spec/orb/shell.html RAW) as oklch [L, C, h]. Orb art only: the rest of the UI
// takes color from the theme tokens. Index 0..9 is stop 50, 100, 200 … 900.
import type { OrbHue } from "./art";

export type Oklch = readonly [number, number, number];
export type Ramp = readonly [
	Oklch,
	Oklch,
	Oklch,
	Oklch,
	Oklch,
	Oklch,
	Oklch,
	Oklch,
	Oklch,
	Oklch,
];

export const ramps: Record<OrbHue, Ramp> = {
	sage: [
		[0.975, 0.01, 118.0],
		[0.945, 0.021, 120.4],
		[0.895, 0.036, 122.9],
		[0.83, 0.053, 125.3],
		[0.75, 0.07, 127.8],
		[0.665, 0.082, 130.2],
		[0.58, 0.085, 132.7],
		[0.49, 0.078, 135.1],
		[0.395, 0.066, 137.6],
		[0.3, 0.051, 140.0],
	],
	cyan: [
		[0.975, 0.014, 215.0],
		[0.945, 0.029, 216.9],
		[0.895, 0.048, 218.8],
		[0.83, 0.071, 220.7],
		[0.75, 0.094, 222.6],
		[0.665, 0.11, 224.4],
		[0.58, 0.111, 226.3],
		[0.49, 0.096, 228.2],
		[0.395, 0.079, 230.1],
		[0.3, 0.061, 232.0],
	],
	teal: [
		[0.975, 0.013, 182.5],
		[0.945, 0.028, 182.5],
		[0.895, 0.046, 182.5],
		[0.83, 0.068, 182.5],
		[0.75, 0.09, 182.5],
		[0.665, 0.106, 182.5],
		[0.58, 0.104, 182.5],
		[0.49, 0.088, 182.5],
		[0.395, 0.071, 182.5],
		[0.3, 0.054, 182.5],
	],
	dusk: [
		[0.975, 0.012, 258.0],
		[0.945, 0.026, 258.9],
		[0.895, 0.05, 259.8],
		[0.83, 0.074, 260.7],
		[0.75, 0.098, 261.6],
		[0.665, 0.115, 262.4],
		[0.58, 0.12, 263.3],
		[0.49, 0.11, 264.2],
		[0.395, 0.094, 265.1],
		[0.3, 0.072, 266.0],
	],
	peach: [
		[0.975, 0.017, 68.0],
		[0.945, 0.037, 65.6],
		[0.895, 0.063, 63.1],
		[0.83, 0.093, 60.7],
		[0.75, 0.123, 58.2],
		[0.665, 0.144, 55.8],
		[0.58, 0.147, 53.3],
		[0.49, 0.128, 50.9],
		[0.395, 0.107, 48.4],
		[0.3, 0.085, 46.0],
	],
	ochre: [
		[0.975, 0.013, 98.0],
		[0.945, 0.028, 96.4],
		[0.895, 0.046, 94.9],
		[0.83, 0.068, 93.3],
		[0.75, 0.09, 91.8],
		[0.665, 0.106, 90.2],
		[0.58, 0.11, 88.7],
		[0.49, 0.1, 87.1],
		[0.395, 0.081, 85.6],
		[0.3, 0.062, 84.0],
	],
	stone: [
		[0.975, 0.004, 80.0],
		[0.945, 0.007, 78.4],
		[0.895, 0.013, 76.9],
		[0.83, 0.019, 75.3],
		[0.75, 0.025, 73.8],
		[0.665, 0.029, 72.2],
		[0.58, 0.03, 70.7],
		[0.49, 0.028, 69.1],
		[0.395, 0.023, 67.6],
		[0.3, 0.018, 66.0],
	],
};

/**
 * The Bot palette in the spec's hash order (do not reorder: a Bot's hue is its
 * index here). Each hue is drawn from a Hashi token, noted in the spec:
 * sage --primary, peach --chart-4, ochre --chart-2, teal --accent-teal,
 * cyan --chart-3, dusk --info, stone --zen-brown-*.
 */
export const ORB_HUES = [
	"sage",
	"peach",
	"ochre",
	"teal",
	"cyan",
	"dusk",
	"stone",
] as const satisfies readonly OrbHue[];

/** A Bot's hue from its name: FNV-1a 32-bit over UTF-16 code units, as the spec's `hueForBot`. */
export function orbHueFor(name: string): OrbHue {
	let hash = 0x811c9dc5;
	for (let index = 0; index < name.length; index++)
		hash = Math.imul(hash ^ name.charCodeAt(index), 0x01000193) >>> 0;
	return ORB_HUES[hash % ORB_HUES.length]!;
}

/** The check on the success disc (`--bot-on-solid` in light mode): white */
export const onSolid: Oklch = [1, 0, 0];
