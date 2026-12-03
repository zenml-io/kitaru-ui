import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	clampPanelWidth,
	contentMin,
	flipDelta,
	glideViewport,
	keepVisible,
	panelSize,
	resizeEdge,
	sidePresence,
	slotLayout,
	slotPresence,
	type Viewport,
} from "./layout-motion";
import { canvas, dur, ease, quinticOut, slot } from "./motion";

describe("push-layout values", () => {
	it("keeps the prototype's sizes and edge steps", () => {
		expect(panelSize.slot).toEqual({ initial: 440, min: 360, max: 720 });
		expect(panelSize.side).toEqual({ initial: 240, min: 200, max: 360 });
		expect(panelSize.nav).toEqual({ initial: 248, min: 200, max: 360 });
		expect(contentMin).toBe(400);
		expect(resizeEdge).toEqual({
			keyStep: 16,
			shiftFactor: 4,
			collapseSlack: 40,
		});
	});

	it("enters the slot from 24 px in 180 ms and leaves in 140 ms", () => {
		const presence = slotPresence(false);
		expect(presence.initial).toEqual({ opacity: 0, x: slot.offset });
		expect(presence.animate.transition).toEqual({
			duration: 0.18,
			ease: ease.settle,
		});
		expect(presence.exit).toEqual({
			opacity: 0,
			x: 24,
			transition: { duration: 0.14, ease: ease.settle },
		});
	});

	it("jumps the slot's offset under reduced motion and keeps the fade", () => {
		const presence = slotPresence(true);
		expect(presence.animate.transition).toEqual({
			duration: 0.18,
			ease: ease.settle,
			x: { duration: 0 },
		});
		expect(presence.exit.transition).toEqual({
			duration: 0.14,
			ease: ease.settle,
			x: { duration: 0 },
		});
	});

	it("fades a side panel in 300 ms and out at the exit factor", () => {
		expect(sidePresence.animate.transition.duration).toBe(dur.enter);
		expect(sidePresence.exit.transition.duration).toBe(
			dur.enter * dur.exitFactor
		);
		expect(sidePresence.initial).toEqual({ opacity: 0 });
	});
});

describe("slotLayout", () => {
	it("pushes with the requested width while the content keeps the larger half", () => {
		expect(slotLayout(1366, 440)).toEqual({
			width: 440,
			max: 683,
			takeover: false,
		});
		expect(slotLayout(1000, 700)).toEqual({
			width: 500,
			max: 500,
			takeover: false,
		});
		expect(slotLayout(1600, 720)).toEqual({
			width: 720,
			max: 720,
			takeover: false,
		});
	});

	it("keeps its minimum before the half when the room is tight", () => {
		expect(slotLayout(780, 440)).toEqual({
			width: 380,
			max: 380,
			takeover: false,
		});
	});

	it("takes over the column when pushing would leave the content too narrow", () => {
		expect(slotLayout(326, 440).takeover).toBe(true);
		expect(slotLayout(759, 440).takeover).toBe(true);
		expect(slotLayout(760, 440).takeover).toBe(false);
	});
});

describe("clampPanelWidth", () => {
	it("rounds into the range and never returns less than the minimum", () => {
		expect(clampPanelWidth(500.4, 360, 720)).toBe(500);
		expect(clampPanelWidth(100, 360, 720)).toBe(360);
		expect(clampPanelWidth(900, 360, 720)).toBe(720);
		expect(clampPanelWidth(500, 360, 300)).toBe(360);
	});
});

describe("keepVisible", () => {
	const node = { x: 13, y: 13, width: 238, height: 40 };

	it("centers the node on the narrowed canvas and keeps the height and zoom", () => {
		expect(
			keepVisible(
				node,
				{ x: 551, y: 128.5, zoom: 1 },
				{ width: 926, height: 605 }
			)
		).toEqual({ x: 331, y: 128.5, zoom: 1 });
	});

	it("leaves a centered node alone", () => {
		expect(
			keepVisible(
				node,
				{ x: 551, y: 128.5, zoom: 1 },
				{ width: 1366, height: 605 }
			)
		).toBeNull();
	});

	it("centers vertically only when the node is cut off", () => {
		const low = { x: 13, y: 600, width: 238, height: 75 };
		expect(
			keepVisible(
				low,
				{ x: 331, y: 128.5, zoom: 1 },
				{ width: 926, height: 605 }
			)
		).toEqual({ x: 331, y: 302.5 - 637.5, zoom: 1 });
	});
});

describe("flipDelta", () => {
	it("returns the transform that puts the last box back on the first", () => {
		expect(
			flipDelta(
				{ x: 65, y: 9, width: 1366, height: 882 },
				{ x: 305, y: 9, width: 1126, height: 882 }
			)
		).toEqual({ x: -240, y: 0, scaleX: 1366 / 1126, scaleY: 1 });
	});
});

describe("glideViewport", () => {
	// A manual frame clock, so every sample lands at a known time.
	let queue: Map<number, FrameRequestCallback>;
	let nextId: number;
	const tick = (now: number) => {
		const pending = [...queue.values()];
		queue.clear();
		for (const callback of pending) callback(now);
	};

	beforeEach(() => {
		queue = new Map();
		nextId = 0;
		vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
			nextId += 1;
			queue.set(nextId, callback);
			return nextId;
		});
		vi.stubGlobal("cancelAnimationFrame", (id: number) => {
			queue.delete(id);
		});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	const from: Viewport = { x: 0, y: 0, zoom: 1 };
	const to: Viewport = { x: -300, y: 120, zoom: 1 };

	function run(frames: number[]) {
		const seen: Viewport[] = [];
		glideViewport(from, to, (viewport) => seen.push(viewport));
		for (const now of frames) tick(now);
		return seen;
	}

	it("pans monotonically toward the target and keeps the zoom", () => {
		const frames = Array.from({ length: 25 }, (_, i) => 1000 + i * 16);
		const seen = run(frames);
		for (let i = 1; i < seen.length; i++) {
			expect(seen[i].x).toBeLessThanOrEqual(seen[i - 1].x);
			expect(seen[i].y).toBeGreaterThanOrEqual(seen[i - 1].y);
			expect(seen[i].zoom).toBe(1);
		}
	});

	it("follows the quintic curve and lands on the target at 360 ms", () => {
		expect(canvas.glideMs).toBe(360);
		const seen = run([1000, 1180, 1360, 1400]);
		const k = quinticOut(0.5);
		expect(seen[1].x).toBeCloseTo(-300 * k, 6);
		expect(seen[1].y).toBeCloseTo(120 * k, 6);
		expect(seen[2]).toEqual(to);
		// The glide stops once it lands.
		expect(seen).toHaveLength(3);
		expect(queue.size).toBe(0);
	});

	it("stops updating once cancelled", () => {
		const seen: Viewport[] = [];
		const cancel = glideViewport(from, to, (viewport) => seen.push(viewport));
		tick(1000);
		tick(1100);
		cancel();
		tick(1200);
		expect(seen).toHaveLength(2);
		expect(queue.size).toBe(0);
	});

	it("starts a retargeted glide from the last emitted viewport", () => {
		let last = from;
		const cancel = glideViewport(from, to, (viewport) => {
			last = viewport;
		});
		tick(1000);
		tick(1100);
		cancel();
		const midway = last;
		const next: Viewport = { x: 200, y: -40, zoom: 1 };
		const seen: Viewport[] = [];
		glideViewport(midway, next, (viewport) => seen.push(viewport));
		tick(2000);
		tick(2360);
		expect(seen[0]).toEqual(midway);
		expect(seen[1].x).toBeCloseTo(next.x, 9);
		expect(seen[1].y).toBeCloseTo(next.y, 9);
		expect(seen[1].zoom).toBe(1);
	});
});
