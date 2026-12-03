import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { Resvg } from "@resvg/resvg-js";
import { describe, expect, it } from "vitest";

import {
	CENTER,
	DOMINANT_SIZE,
	TOLERANCE,
	checkContract,
} from "../../scripts/lib/logo-contract.mjs";

// Service logos are drawn side by side at a single size, so an asset whose ink
// is off-size or off-center reads as a crooked row in the product, not as a
// broken file — nobody opens the SVG to find out why. `logo:normalize`
// self-checks the one asset it writes, but nothing stops a hand-edited or
// hand-dropped mark landing in assets/service-logos/ off-contract, and nothing
// re-checks the 119 already committed. This gate re-measures every one of them
// against the same helper the authoring script uses, so the set can only drift
// by failing CI. Recipe: shared/hashi/CONTRIBUTING.md ("Service logos").

const assets = join(
	dirname(fileURLToPath(import.meta.url)),
	"..",
	"..",
	"assets",
	"service-logos"
);

// Whether every opaque pixel of a rendered mark is black or a near-black navy, green or grey. currentColor is painted magenta
// first, so a mark that already follows the text colour never reads as black. Rendering covers
// implicit fills, style attributes, rgb() and inheritance alike.
function rendersOnlyBlack(svg: string) {
	const marked = svg.replace(/currentColor/gi, "#ff00ff");
	const { pixels } = new Resvg(marked, {
		fitTo: { mode: "width", value: 96 },
	}).render();
	let ink = 0;
	for (let i = 0; i < pixels.length; i += 4) {
		if (pixels[i + 3] < 200) continue;
		ink++;
		if (Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) > 90) return false;
	}
	return ink > 0;
}

describe("service-logos: one-colour dark marks follow the text colour", () => {
	const files = readdirSync(assets)
		.filter((f) => f.endsWith(".svg"))
		.sort();

	// A mark drawn only in a dark colour vanishes on dark grounds. Those brands (GitHub, OpenAI, X...)
	// draw it light there, so the asset paints with currentColor and takes the text colour.
	for (const file of files) {
		it(`${file}: is not drawn only in a dark colour`, () => {
			expect(
				rendersOnlyBlack(readFileSync(join(assets, file), "utf8")),
				`assets/service-logos/${file} renders only in a dark colour, so it disappears in dark mode. Paint it with fill="currentColor" instead.`
			).toBe(false);
		});
	}
});

describe("service-logos: rendered ink contract", () => {
	const files = readdirSync(assets)
		.filter((f) => f.endsWith(".svg"))
		.sort();

	// Without this, an empty or moved asset directory would collect zero cases
	// and report the whole gate as green.
	it("has committed assets to measure", () => {
		expect(files.length).toBeGreaterThan(0);
	});

	for (const file of files) {
		it(`${file}: dominant side ${DOMINANT_SIZE} centered at (${CENTER}, ${CENTER})`, () => {
			const { ok, dominant, cx, cy } = checkContract(
				readFileSync(join(assets, file), "utf8")
			);
			// Report what was measured, not just that it was wrong — the number
			// says whether the mark is mis-scaled, off-center, or empty.
			const measured =
				dominant === null
					? "renders empty (no ink)"
					: `dominant=${dominant.toFixed(3)} center=(${cx.toFixed(3)}, ${cy.toFixed(3)})`;
			expect(
				ok,
				`assets/service-logos/${file} is off-contract: ${measured}; expected dominant ${DOMINANT_SIZE} and center (${CENTER}, ${CENTER}), both +/- ${TOLERANCE}. Re-normalize the raw mark: pnpm --filter @zenml/hashi logo:normalize <raw.svg> ${file.replace(/\.svg$/, "")} --force`
			).toBe(true);
		});
	}
});
