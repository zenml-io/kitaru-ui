import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

import { tableRowLinkClass } from "../DataTable/DataTable";
import { TooltipProvider } from "../../primitives/tooltip/tooltip";
import { TruncationHints } from "./TruncationHints";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const LONG = "Refunds after a failed policy lookup on the second attempt";

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render() {
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() =>
		root?.render(
			<TooltipProvider>
				<TruncationHints />
				<button type="button">Before</button>
				<div data-testid="list" style={{ height: 80, overflowY: "auto" }}>
					<button type="button" style={{ display: "block", width: 120 }}>
						<span
							style={{
								display: "block",
								overflow: "hidden",
								textOverflow: "ellipsis",
								whiteSpace: "nowrap",
							}}
						>
							{LONG}
						</span>
					</button>
					<div style={{ height: 400 }} />
				</div>
				<table style={{ tableLayout: "fixed", width: 200 }}>
					<tbody>
						<tr style={{ position: "relative" }}>
							<td style={{ width: 120 }}>
								<button
									type="button"
									data-row-cover=""
									aria-label="Open row"
									style={{ position: "absolute", inset: 0 }}
								/>
								<span
									style={{
										display: "block",
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
										pointerEvents: "none",
									}}
								>
									Answers support tickets and issues refunds
								</span>
							</td>
						</tr>
						<tr style={{ position: "relative" }}>
							<td style={{ width: 120 }}>
								{/* A DataTable row link, found by its classes alone */}
								<a
									href="#row"
									className={tableRowLinkClass}
									aria-label="Open linked row"
									style={{ position: "absolute", inset: 0 }}
								/>
								<span
									style={{
										display: "block",
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
										pointerEvents: "none",
									}}
								>
									Escalates billing disputes to a human reviewer
								</span>
							</td>
						</tr>
					</tbody>
				</table>
			</TooltipProvider>
		)
	);
}

const hint = () =>
	document.querySelector("[data-slot=truncation-hint]")?.textContent ?? null;
const wait = (ms: number) =>
	act(() => new Promise((resolve) => setTimeout(resolve, ms)));

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
});

describe("TruncationHints", () => {
	it("shows clipped text on keyboard focus and keeps it through the focus's own scroll", async () => {
		render();
		(document.querySelector("button") as HTMLButtonElement).focus();
		await userEvent.keyboard("{Tab}");
		await wait(400);
		expect(hint()).toBe(LONG);
		act(() =>
			document
				.querySelector("[data-testid=list]")
				?.dispatchEvent(new Event("scroll"))
		);
		await wait(50);
		expect(hint()).toBe(LONG);
	});

	it("closes a focus hint when the user scrolls with a key, the wheel, or a finger", async () => {
		for (const scroll of [
			() => userEvent.keyboard("{PageDown}"),
			() =>
				act(() =>
					document
						.querySelector("[data-testid=list]")
						?.dispatchEvent(
							new WheelEvent("wheel", { bubbles: true, deltaY: 40 })
						)
				),
			() =>
				act(() =>
					document
						.querySelector("[data-testid=list]")
						?.dispatchEvent(new Event("touchmove", { bubbles: true }))
				),
		]) {
			render();
			(document.querySelector("button") as HTMLButtonElement).focus();
			await userEvent.keyboard("{Tab}");
			await wait(400);
			expect(hint()).toBe(LONG);
			await scroll();
			act(() =>
				document
					.querySelector("[data-testid=list]")
					?.dispatchEvent(new Event("scroll"))
			);
			await wait(50);
			expect(hint()).toBeNull();
			act(() => root?.unmount());
			container?.remove();
		}
	});

	it("reads a focused row cover's clipped cell", async () => {
		render();
		(
			document.querySelector("[data-testid=list] button") as HTMLButtonElement
		).focus();
		await userEvent.keyboard("{Tab}");
		expect(document.activeElement?.getAttribute("aria-label")).toBe("Open row");
		await wait(400);
		expect(hint()).toBe("Answers support tickets and issues refunds");
	});

	it("drops a pending hint when focus moves on quickly", async () => {
		render();
		(document.querySelector("button") as HTMLButtonElement).focus();
		await userEvent.keyboard("{Tab}");
		await wait(100);
		await userEvent.keyboard("{Tab}");
		await wait(100);
		await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
		await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
		await wait(400);
		expect(hint()).toBeNull();
	});

	it("reads a clipped cell through a DataTable row link, after the shared delay", async () => {
		render();
		await page.getByRole("link", { name: "Open linked row" }).hover();
		await wait(150);
		expect(hint()).toBeNull();
		await wait(300);
		expect(hint()).toBe("Escalates billing disputes to a human reviewer");
	});
});
