import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { MotionCrossfade } from "./MotionCrossfade";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render(component: ReactNode) {
	if (!root) {
		container = document.createElement("div");
		document.body.append(container);
		root = createRoot(container);
	}
	act(() => root!.render(component));
}

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
	container = undefined;
});

// Specs run without the Tailwind build, so they check the classes; the motion
// replays check the computed animation, normal and reduced
const slot = () =>
	document.querySelector<HTMLElement>("[data-slot='motion-crossfade']")!;
const classes = () => [...slot().classList];

describe("MotionCrossfade", () => {
	it("renders the first content settled", () => {
		render(<MotionCrossfade swapKey="a">First</MotionCrossfade>);
		expect(slot().hasAttribute("data-animate")).toBe(false);
		expect(classes()).not.toContain("animate-motion-swap");
	});

	it("remounts on a new key and plays the swap entrance", () => {
		render(<MotionCrossfade swapKey="a">First</MotionCrossfade>);
		const first = slot();
		render(<MotionCrossfade swapKey="b">Second</MotionCrossfade>);
		expect(slot()).not.toBe(first);
		expect(slot().textContent).toBe("Second");
		expect(classes()).toEqual(
			expect.arrayContaining([
				"animate-motion-swap",
				"motion-reduce:animate-none",
			])
		);
		// Every later swap animates too, including a return to the first key
		render(<MotionCrossfade swapKey="a">First</MotionCrossfade>);
		expect(classes()).toContain("animate-motion-swap");
	});

	it("fades a mounting screen without moving it", () => {
		render(
			<MotionCrossfade variant="fade" swapKey="home">
				Home
			</MotionCrossfade>
		);
		render(
			<MotionCrossfade variant="fade" swapKey="chat">
				Chat
			</MotionCrossfade>
		);
		expect(classes()).toContain("animate-motion-fade");
		expect(classes()).not.toContain("animate-motion-swap");
	});

	it("plays on the first mount when asked", () => {
		render(
			<MotionCrossfade swapKey="a" initial>
				First
			</MotionCrossfade>
		);
		expect(classes()).toContain("animate-motion-swap");
	});

	it("keeps focus on the control that swapped the content", () => {
		function Swapper({ index }: { index: number }) {
			return (
				<div>
					<button type="button">Next</button>
					<MotionCrossfade swapKey={index}>Session {index}</MotionCrossfade>
				</div>
			);
		}
		render(<Swapper index={1} />);
		const button = document.querySelector("button")!;
		button.focus();
		render(<Swapper index={2} />);
		expect(document.activeElement).toBe(button);
	});
});
