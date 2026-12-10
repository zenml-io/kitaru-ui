import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { page } from "vitest/browser";

import {
	TOOLTIP_DELAY,
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "./tooltip";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
});

const wait = (ms: number) =>
	act(() => new Promise((resolve) => setTimeout(resolve, ms)));
const content = () => document.querySelector("[data-slot=tooltip-content]");

it("waits TOOLTIP_DELAY before opening, so every hint opens at one pace", async () => {
	expect(TOOLTIP_DELAY).toBe(300);
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() =>
		root?.render(
			<TooltipProvider>
				<Tooltip>
					<TooltipTrigger render={<button type="button" />}>
						Notifications
					</TooltipTrigger>
					<TooltipContent>3 unread</TooltipContent>
				</Tooltip>
			</TooltipProvider>
		)
	);

	await page.getByRole("button", { name: "Notifications" }).hover();
	await wait(TOOLTIP_DELAY / 2);
	expect(content()).toBeNull();
	await expect.element(page.getByText("3 unread")).toBeVisible();
});
