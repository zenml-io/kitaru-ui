import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

import { TooltipProvider } from "@zenml/hashi/primitives/tooltip";
import { BadgeList } from "./BadgeList";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

const items = [
	{ key: "a", label: "answer-grade" },
	{ key: "b", label: "relevance" },
	{ key: "c", label: "citation-audit" },
];

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
});

describe("BadgeList", () => {
	it("lets cell clicks pass through the root while +N opens a disclosure without bubbling", async () => {
		const onRowClick = vi.fn();
		container = document.createElement("div");
		document.body.append(container);
		root = createRoot(container);
		act(() =>
			root?.render(
				<div onClick={onRowClick} style={{ width: 140 }}>
					<BadgeList items={items} />
				</div>
			)
		);

		const list = container.querySelector("[data-slot=badge-list]");
		expect(list?.className).toContain("pointer-events-none");

		const more = page.getByRole("button", { name: /^Show \d+ more$/ });
		await expect.element(more).toBeVisible();
		expect(
			container.querySelector("[data-slot=badge-list-more]")?.className
		).toContain("pointer-events-auto");

		await act(async () => {
			await more.click();
		});

		await expect
			.element(page.getByRole("dialog"))
			.toHaveTextContent(/citation-audit/);
		expect(onRowClick).not.toHaveBeenCalled();
	});

	it("shows a chip's full value in a tooltip, raised so a row link does not swallow the hover", async () => {
		container = document.createElement("div");
		document.body.append(container);
		root = createRoot(container);
		act(() =>
			root?.render(
				<TooltipProvider>
					<div style={{ width: 400 }}>
						<BadgeList
							items={[
								{
									key: "a",
									label: "Agent · 95dcab12",
									title: "019fb387-95dcab12",
								},
								{ key: "b", label: "Evaluator" },
							]}
						/>
					</div>
				</TooltipProvider>
			)
		);

		// The first match is the chip shown; the rest are hidden measuring copies
		const pinned = page.getByText("Agent · 95dcab12").first();
		const chip = pinned.element().closest("[data-slot=badge]");
		expect(chip?.className).toContain("pointer-events-auto");
		expect(chip?.hasAttribute("title")).toBe(false);
		await pinned.hover();
		await expect.element(page.getByText("019fb387-95dcab12")).toBeVisible();

		const plain = page.getByText("Evaluator").first().element();
		expect(plain.closest("[data-tooltip-trigger]")).toBeNull();
	});
});
