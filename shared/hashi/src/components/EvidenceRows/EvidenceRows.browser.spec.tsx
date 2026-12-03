import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { page } from "vitest/browser";
import { EvidenceRows } from "./EvidenceRows";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render(count: number) {
	const rows = Array.from({ length: count }, (_, i) => ({
		id: String(i),
		title: `ses_${i}`,
	}));
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() => root!.render(<EvidenceRows label="Evidence" rows={rows} />));
}

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
	container = undefined;
});

it("shows the first three rows until Show more is clicked", async () => {
	render(5);
	expect(page.getByRole("listitem").all()).toHaveLength(3);

	await page.getByRole("button", { name: "Show more" }).click();
	expect(page.getByRole("listitem").all()).toHaveLength(5);

	await page.getByRole("button", { name: "Show less" }).click();
	expect(page.getByRole("listitem").all()).toHaveLength(3);
});

it("shows no toggle with three rows or fewer", async () => {
	render(3);
	expect(page.getByRole("listitem").all()).toHaveLength(3);
	await expect.element(page.getByRole("button")).not.toBeInTheDocument();
});
