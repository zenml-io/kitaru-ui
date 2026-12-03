import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MotionPresence, type MotionPresenceProps } from "./MotionPresence";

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

const slots = () =>
	document.querySelectorAll<HTMLElement>("[data-slot='motion-presence']");
const slot = () => slots()[0]!;
const opacity = (el: HTMLElement) => Number(getComputedStyle(el).opacity);
// Waits real time so the motion runtime advances its frames
const wait = (ms: number) =>
	act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));

function Panel(props: Partial<MotionPresenceProps>) {
	return (
		<div>
			<button type="button">Toggle</button>
			<MotionPresence show preset="slot" {...props}>
				Form
			</MotionPresence>
		</div>
	);
}

describe("MotionPresence", () => {
	it("renders content that is open on the first mount settled", () => {
		render(<Panel />);
		expect(opacity(slot())).toBe(1);
		expect(getComputedStyle(slot()).transform).toBe("none");
	});

	it("plays the entrance on the first mount when asked", async () => {
		render(<Panel initial />);
		await wait(40);
		expect(opacity(slot())).toBeLessThan(1);
		await wait(400);
		expect(opacity(slot())).toBe(1);
	});

	it("enters content that mounts later", async () => {
		render(<Panel show={false} />);
		expect(slots()).toHaveLength(0);
		render(<Panel show />);
		await wait(40);
		expect(opacity(slot())).toBeLessThan(1);
		expect(getComputedStyle(slot()).transform).not.toBe("none");
		await wait(400);
		expect(opacity(slot())).toBe(1);
	});

	it("lifts exiting content out of the flow and removes it when the exit ends", async () => {
		const onExitComplete = vi.fn();
		render(<Panel onExitComplete={onExitComplete} />);
		render(<Panel show={false} onExitComplete={onExitComplete} />);
		await wait(40);
		expect(slots()).toHaveLength(1);
		expect(getComputedStyle(slot()).position).toBe("absolute");
		await wait(400);
		expect(slots()).toHaveLength(0);
		expect(onExitComplete).toHaveBeenCalledTimes(1);
	});

	it("keeps focus on the control that opened and closed the content", async () => {
		render(<Panel show={false} />);
		const button = document.querySelector("button")!;
		button.focus();
		render(<Panel show />);
		await wait(40);
		expect(document.activeElement).toBe(button);
		render(<Panel show={false} />);
		await wait(400);
		expect(document.activeElement).toBe(button);
	});

	it("jumps the offset and keeps the fade under reduced motion", async () => {
		render(
			<MotionConfig reducedMotion="always">
				<Panel show={false} />
			</MotionConfig>
		);
		render(
			<MotionConfig reducedMotion="always">
				<Panel show />
			</MotionConfig>
		);
		await wait(40);
		expect(getComputedStyle(slot()).transform).toBe("none");
		expect(opacity(slot())).toBeLessThan(1);
		await wait(400);
		expect(opacity(slot())).toBe(1);
	});
});
