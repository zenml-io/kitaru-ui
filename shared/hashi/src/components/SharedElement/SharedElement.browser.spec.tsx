import { act, StrictMode, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { captureMorph, clearMorphs, readMorph } from "@zenml/hashi/lib/morph";
import { morph } from "@zenml/hashi/lib/motion";

import { SharedElement, SharedElementGroup, useMorphIn } from "./SharedElement";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render(node: ReactNode) {
	if (!container) {
		container = document.createElement("div");
		container.style.width = "800px";
		document.body.append(container);
		root = createRoot(container);
	}
	act(() => root!.render(node));
}

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
	container = undefined;
	clearMorphs();
	vi.restoreAllMocks();
});

const frames = (count = 2) =>
	new Promise<void>((resolve) => {
		const step = (left: number) =>
			left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
		step(count);
	});

/** A 40 × 20 control at the top left, as the box a press captures. */
function capture(id: string) {
	const control = document.createElement("button");
	control.style.cssText =
		"position:fixed;left:400px;top:300px;width:40px;height:20px;background:rgb(255, 0, 0)";
	document.body.append(control);
	captureMorph(id, control);
	control.remove();
}

function Arrival({ id, empty }: { id?: string; empty?: boolean }) {
	const ref = useMorphIn<HTMLDivElement>(id);
	return (
		<div
			ref={ref}
			data-testid="arrival"
			className="bg-primary"
			style={{ width: empty ? 0 : 200, height: 40 }}
		>
			<span data-testid="child">Arrived</span>
		</div>
	);
}

const arrival = () =>
	container!.querySelector<HTMLElement>("[data-testid='arrival']")!;
const child = () =>
	container!.querySelector<HTMLElement>("[data-testid='child']")!;
const scaleX = (element: HTMLElement) =>
	new DOMMatrix(getComputedStyle(element).transform).a;

function reducedMotion(matches: boolean) {
	const real = window.matchMedia.bind(window);
	vi.spyOn(window, "matchMedia").mockImplementation((query: string) =>
		query === "(prefers-reduced-motion: reduce)"
			? ({ ...real(query), matches } as MediaQueryList)
			: real(query)
	);
}

describe("useMorphIn", () => {
	it("grows from the captured box, then hides the children until the late fade", async () => {
		reducedMotion(false);
		capture("a");
		render(<Arrival id="a" />);
		await frames();
		expect(scaleX(arrival())).toBeLessThan(0.5);
		expect(arrival().style.transformOrigin).toBe("0px 0px");
		expect(Number(getComputedStyle(child()).opacity)).toBe(0);
	});

	it("starts its clock on the first frame, however long the mount took", async () => {
		reducedMotion(false);
		capture("a");
		render(<Arrival id="a" />);
		// Main-thread work after the mount must not be skipped over: the first frame still shows the captured box. This
		// relies on Motion starting an animation's clock at the frame it is created in; if an upgrade changes that, this
		// fails and useMorphIn's start needs revisiting
		const busyUntil = performance.now() + 30;
		while (performance.now() < busyUntil);
		await frames(1);
		expect(scaleX(arrival())).toBeCloseTo(40 / 200, 2);
	});

	it("appears settled without a snapshot, an id or a box", async () => {
		reducedMotion(false);
		render(<Arrival id="missing" />);
		await frames();
		expect(arrival().getAttribute("style")).not.toContain("transform");
		capture("b");
		render(<Arrival key="no-id" />);
		await frames();
		expect(arrival().getAttribute("style")).not.toContain("transform");
		render(<Arrival key="empty" id="b" empty />);
		await frames();
		expect(arrival().getAttribute("style")).not.toContain("transform");
	});

	it("ignores a snapshot older than the freshness window", async () => {
		reducedMotion(false);
		const now = performance.now();
		vi.spyOn(performance, "now").mockReturnValueOnce(now - morph.freshMs - 1);
		capture("stale");
		vi.mocked(performance.now).mockRestore();
		expect(readMorph("stale")).toBeUndefined();
		render(<Arrival id="stale" />);
		await frames();
		expect(arrival().getAttribute("style")).not.toContain("transform");
	});

	it("still morphs under StrictMode's second effect run", async () => {
		reducedMotion(false);
		capture("strict");
		render(
			<StrictMode>
				<Arrival id="strict" />
			</StrictMode>
		);
		await frames();
		expect(scaleX(arrival())).toBeLessThan(0.5);
	});

	it("leaves no scale, origin, background or hidden content when stopped mid-flight", async () => {
		reducedMotion(false);
		capture("stop");
		render(<Arrival id="stop" />);
		await frames();
		render(<Arrival />);
		expect(arrival().style.transform).toBe("");
		expect(arrival().style.transformOrigin).toBe("");
		expect(arrival().style.backgroundColor).toBe("");
		expect(child().style.opacity).toBe("");
	});

	it("crossfades without moving under reduced motion", async () => {
		reducedMotion(true);
		capture("reduced");
		render(<Arrival id="reduced" />);
		await frames();
		const opacity = Number(getComputedStyle(arrival()).opacity);
		expect(opacity).toBeGreaterThanOrEqual(0);
		expect(opacity).toBeLessThan(1);
		expect(getComputedStyle(arrival()).transform).toBe("none");
	});
});

function Rows({ active, scope = "rows" }: { active: number; scope?: string }) {
	return (
		<SharedElementGroup scope={scope}>
			{[0, 1, 2].map((index) => (
				<div
					key={index}
					style={{ position: "relative", height: 32, marginBottom: 2 }}
				>
					{active === index && (
						<SharedElement
							layoutId="highlight"
							data-testid="highlight"
							style={{ position: "absolute", inset: 0 }}
						/>
					)}
				</div>
			))}
		</SharedElementGroup>
	);
}

const highlight = () =>
	container!.querySelector<HTMLElement>("[data-testid='highlight']")!;

describe("SharedElement", () => {
	it("marks its root and lands settled on first mount", async () => {
		render(<Rows active={0} />);
		await frames();
		expect(highlight().getAttribute("data-slot")).toBe("shared-element");
		expect(getComputedStyle(highlight()).transform).toBe("none");
	});

	it("glides from the previous box and retargets mid-flight", async () => {
		render(<Rows active={0} />);
		await frames();
		render(<Rows active={1} />);
		await frames();
		const first = new DOMMatrix(getComputedStyle(highlight()).transform).f;
		expect(first).toBeLessThan(0);
		render(<Rows active={2} />);
		await frames();
		const retargeted = new DOMMatrix(getComputedStyle(highlight()).transform).f;
		// Still on its way down from where it was, not restarted from row 0
		expect(retargeted).toBeLessThan(0);
		expect(retargeted).toBeGreaterThan(-68);
	});

	it("never glides in from another scope", async () => {
		render(<Rows active={0} scope="a" />);
		await frames();
		render(<Rows key="b" active={2} scope="b" />);
		await frames();
		expect(getComputedStyle(highlight()).transform).toBe("none");
	});
});
