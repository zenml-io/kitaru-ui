import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";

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
});
