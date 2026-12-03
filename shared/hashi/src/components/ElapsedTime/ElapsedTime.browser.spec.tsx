import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ElapsedTime } from "./ElapsedTime";
import { secondsToTimeString } from "@zenml/hashi/lib/format";
import { useElapsedTime } from "@zenml/hashi/hooks/use-elapsed-time";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render(component: React.ReactNode) {
	if (!root) {
		container = document.createElement("div");
		document.body.append(container);
		root = createRoot(container);
	}
	act(() => root!.render(component));
}

const text = () =>
	document.querySelector("[data-slot='elapsed-time']")?.textContent;

beforeEach(() => {
	vi.useFakeTimers();
	vi.setSystemTime(new Date("2026-10-14T12:00:58Z"));
});

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
	container = undefined;
	vi.useRealTimers();
});

const start = "2026-10-14T12:00:00Z";

describe("secondsToTimeString", () => {
	it("drops zero parts and always shows something", () => {
		expect(secondsToTimeString(0)).toBe("0s");
		expect(secondsToTimeString(59)).toBe("59s");
		expect(secondsToTimeString(60)).toBe("1min");
		expect(secondsToTimeString(62)).toBe("1min 2s");
		expect(secondsToTimeString(3600)).toBe("1h");
		expect(secondsToTimeString(3725)).toBe("1h 2min 5s");
		expect(secondsToTimeString(61.9)).toBe("1min 1s");
	});
});

describe("ElapsedTime", () => {
	it("counts whole seconds once a second, across the minute", () => {
		render(<ElapsedTime start={start} />);
		expect(text()).toBe("58s");
		act(() => vi.advanceTimersByTime(999));
		expect(text()).toBe("58s");
		act(() => vi.advanceTimersByTime(1));
		expect(text()).toBe("59s");
		act(() => vi.advanceTimersByTime(3000));
		expect(text()).toBe("1min 2s");
	});

	it("never counts below zero for a start in the future", () => {
		render(<ElapsedTime start="2026-10-14T12:05:00Z" />);
		expect(text()).toBe("0s");
	});

	it("holds at the end time and runs no timer", () => {
		render(<ElapsedTime start={start} end="2026-10-14T12:01:30Z" />);
		expect(text()).toBe("1min 30s");
		expect(vi.getTimerCount()).toBe(0);
		act(() => vi.advanceTimersByTime(5000));
		expect(text()).toBe("1min 30s");
	});

	it("restarts from a new start and keeps one timer", () => {
		render(<ElapsedTime start={start} />);
		render(<ElapsedTime start="2026-10-14T12:00:50Z" />);
		expect(text()).toBe("8s");
		expect(vi.getTimerCount()).toBe(1);
	});

	it("catches up from the clock after a hidden tab skipped ticks", () => {
		render(<ElapsedTime start={start} />);
		// A throttled tab: the clock moves 30 s while only one tick fires
		vi.setSystemTime(new Date("2026-10-14T12:01:28Z"));
		act(() => vi.advanceTimersByTime(1000));
		expect(text()).toBe("1min 29s");
	});

	it("clears its timer on unmount", () => {
		render(<ElapsedTime start={start} />);
		act(() => root?.unmount());
		root = undefined;
		expect(vi.getTimerCount()).toBe(0);
	});

	it("reads an injected clock", () => {
		let clock = Date.parse("2026-10-14T12:00:10Z");
		const now = () => clock;
		render(<ElapsedTime start={start} now={now} />);
		expect(text()).toBe("10s");
		clock += 2000;
		act(() => vi.advanceTimersByTime(1000));
		expect(text()).toBe("12s");
	});
});

describe("useElapsedTime", () => {
	it("takes an inline clock and survives local rerenders", () => {
		let rerender = () => {};
		function Probe() {
			const [, setCount] = useState(0);
			rerender = () => setCount((count) => count + 1);
			const elapsed = useElapsedTime({ start, now: () => Date.now() });
			return <output>{elapsed}</output>;
		}
		render(<Probe />);
		expect(container?.textContent).toBe("58");
		act(() => rerender());
		expect(container?.textContent).toBe("58");
		act(() => vi.advanceTimersByTime(1000));
		expect(container?.textContent).toBe("59");
	});

	it("renders an unparseable start without looping", () => {
		function Probe() {
			return <output>{useElapsedTime({ start: "" })}</output>;
		}
		render(<Probe />);
		expect(container?.textContent).toBe("NaN");
	});
});
