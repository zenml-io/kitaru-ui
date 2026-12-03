import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
	arriveDelay,
	cascadeDelay,
	cssTwins,
	dur,
	ease,
	quinticOut,
	spring,
	stagger,
	staggerDelay,
	wait,
} from "../lib/motion";
import * as motion from "../lib/motion";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../styles/globals.css"), "utf8");
const docs = readFileSync(join(here, "../../MOTION.md"), "utf8");

/** Each MOTION.md table row that names a constant: its cells, unquoted. */
function docRows(): string[][] {
	return [...docs.matchAll(/^\| `([\w.]+)` +\|(.*)\|$/gm)].map((m) => [
		m[1],
		...m[2].split("|").map((cell) => cell.trim().replace(/^`|`$/g, "")),
	]);
}

function valueAt(path: string): unknown {
	return path
		.split(".")
		.reduce<unknown>(
			(object, key) => (object as Record<string, unknown>)[key],
			motion
		);
}

function shown(value: unknown): string {
	return Array.isArray(value) ? `[${value.join(", ")}]` : String(value);
}

/** Declarations of the one `:root` block that holds the motion twins. */
function motionRoot(): Map<string, string> {
	const blocks = [...css.matchAll(/^:root \{\n([\s\S]*?)^\}/gm)]
		.map((m) => m[1])
		.filter((body) => body.includes("--motion-"));
	expect(blocks).toHaveLength(1);
	return new Map(
		[...blocks[0].matchAll(/^\t(--[\w-]+): ([^;]+);/gm)].map((m) => [
			m[1],
			m[2],
		])
	);
}

describe("motion tokens", () => {
	it("copies the prototype values exactly", () => {
		expect(spring).toEqual({
			settle: { type: "spring", stiffness: 170, damping: 26 },
			snappy: { type: "spring", stiffness: 380, damping: 26 },
			gentle: { type: "spring", stiffness: 90, damping: 19 },
			bouncy: { type: "spring", stiffness: 300, damping: 16 },
		});
		expect(dur).toEqual({
			press: 0.1,
			feedback: 0.15,
			enter: 0.3,
			fadeUp: 0.28,
			settle: 0.42,
			roll: 0.35,
			glide: 0.2,
			reduced: 0.15,
			exitFactor: 0.7,
		});
		expect(ease).toEqual({
			settle: [0.22, 1, 0.36, 1],
			emphasis: [0.65, 0, 0.35, 1],
			drawer: [0.32, 0.72, 0, 1],
			glide: [0.23, 1, 0.32, 1],
			roll: [0.4, 0, 0.2, 1],
		});
		expect(stagger).toEqual({ row: 0.03, block: 0.07, max: 12 });
		expect(wait).toEqual({
			skeleton: 150,
			skeletonFade: 200,
			pendingMax: 700,
			workingLabel: 1000,
		});
	});

	it("caps each stagger at its own index", () => {
		expect(staggerDelay(3)).toBeCloseTo(0.09);
		expect(staggerDelay(40, stagger.block)).toBeCloseTo(0.84);
		expect(arriveDelay(4)).toBeCloseTo(0.28);
		expect(arriveDelay(9)).toBeCloseTo(0.35);
		expect(arriveDelay(1, 0.5)).toBeCloseTo(0.57);
		expect(cascadeDelay(7)).toBeCloseTo(0.21);
		expect(cascadeDelay(20)).toBeCloseTo(0.24);
		expect(quinticOut(0)).toBe(0);
		expect(quinticOut(1)).toBe(1);
	});

	it("keeps every CSS twin equal to its JS value", () => {
		const declared = motionRoot();
		for (const [name, value] of cssTwins) {
			expect(declared.get(name), name).toBe(value);
		}
		expect([...declared.keys()].sort()).toEqual(
			cssTwins.map(([name]) => name).sort()
		);
	});

	it("documents every constant and twin in MOTION.md as declared", () => {
		const rows = docRows();
		for (const [path, value] of rows) {
			expect(shown(valueAt(path)), path).toBe(value);
		}
		const documented = new Map(
			rows.filter((row) => row.length === 4).map((row) => [row[2], row[3]])
		);
		expect(documented).toEqual(new Map(cssTwins));
	});

	it("never redefines Tailwind's own eases or transition defaults", () => {
		expect(css).not.toMatch(/^\s*--ease-(out|in|in-out|linear):/m);
		expect(css).not.toMatch(/^\s*--default-transition-/m);
		for (const name of Object.keys(ease)) {
			expect(css).toContain(`--ease-${name}: var(--motion-ease-${name});`);
		}
	});
});
