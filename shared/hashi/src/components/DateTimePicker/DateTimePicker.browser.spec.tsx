import { act, createRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it } from "vitest";

import { DateTimePicker } from "./DateTimePicker";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;

afterEach(() => {
	act(() => root?.unmount());
	document.body.replaceChildren();
});

it("hands its ref to the trigger, so a form can focus it", () => {
	const ref = createRef<HTMLButtonElement>();
	const container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() =>
		root!.render(
			<DateTimePicker
				ref={ref}
				aria-label="Start time"
				value="2026-07-01T09:30"
				onChange={() => {}}
			/>
		)
	);
	expect(ref.current).toBe(
		container.querySelector('[data-slot="date-time-picker"]')
	);
	act(() => ref.current!.focus());
	expect(document.activeElement).toBe(ref.current);
});
