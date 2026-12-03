import { act, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { page } from "vitest/browser";
import { DetailPanelLayout } from "./DetailPanelLayout";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;

afterEach(() => {
	act(() => root?.unmount());
	root = undefined;
	document.body.replaceChildren();
});

function render(children: ReactNode) {
	const container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() => root!.render(children));
}

function PanelExample() {
	const [open, setOpen] = useState(false);
	return (
		<div style={{ width: 1100, height: 500, display: "flex" }}>
			<DetailPanelLayout
				resizeLabel="Resize panel"
				open={open}
				onClose={() => setOpen(false)}
				panel={
					<aside aria-label="Run details" className="h-full w-full">
						<button onClick={() => setOpen(false)}>Close details</button>
					</aside>
				}
			>
				<button onClick={() => setOpen(true)}>All details</button>
			</DetailPanelLayout>
		</div>
	);
}

// Hashi's browser specs run without its stylesheet, so the layout check that
// relies on Tailwind classes lives in shared/zenml (src/ui/DetailPanelLayout.browser.spec.tsx).
it("glides the run panel open and closes it", async () => {
	await page.viewport(1200, 800);
	render(<PanelExample />);
	const widths: number[] = [];
	const resize = new ResizeObserver((entries) => {
		for (const entry of entries) widths.push(entry.contentRect.width);
	});
	const mutations = new MutationObserver(() => {
		const slot = document.querySelector('[data-slot="push-layout-slot"]');
		if (slot) resize.observe(slot);
	});
	try {
		mutations.observe(document.body, { childList: true, subtree: true });
		await page
			.getByRole("button", { name: "All details", exact: true })
			.click();
		await expect
			.element(page.getByRole("complementary", { name: "Run details" }))
			.toBeVisible();
		for (let frame = 0; frame < 90; frame++) {
			await new Promise<void>((resolve) =>
				requestAnimationFrame(() => resolve())
			);
			const width =
				document
					.querySelector('[data-slot="push-layout-slot"]')
					?.getBoundingClientRect().width ?? 0;
			if (width >= 439 && widths.length > 1) break;
		}
		mutations.disconnect();
		resize.disconnect();
		expect(
			widths.some((width) => width > 1 && width < 439),
			JSON.stringify(widths)
		).toBe(true);
		await expect
			.element(page.getByRole("complementary", { name: "Run details" }))
			.toBeVisible();
		await page.getByRole("button", { name: "Close details" }).click();
		await expect
			.element(page.getByRole("complementary", { name: "Run details" }))
			.not.toBeInTheDocument();
		await expect
			.element(page.getByRole("button", { name: "All details", exact: true }))
			.toBeVisible();
	} finally {
		mutations.disconnect();
		resize.disconnect();
	}
});
