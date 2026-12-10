import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";

import { tableRowLinkClass } from "../DataTable/DataTable";
import { TooltipProvider } from "../../primitives/tooltip/tooltip";
import { Timestamp } from "./Timestamp";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render(onOpen: (event: MouseEvent) => void) {
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() =>
		root?.render(
			<TooltipProvider>
				<table>
					<tbody>
						{/* No stylesheet here, so the link sits in its own cell: a
						    press on the date reaches it only by being handed on */}
						<tr>
							<td>
								<a
									href="#row"
									className={tableRowLinkClass}
									onClick={(event) => {
										event.preventDefault();
										onOpen(event.nativeEvent);
									}}
								>
									Open row
								</a>
							</td>
							<td>
								<Timestamp value="2026-10-22T14:05:33Z" />
							</td>
						</tr>
					</tbody>
				</table>
			</TooltipProvider>
		)
	);
	return container;
}

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
});

describe("Timestamp", () => {
	it("opens its row when pressed, modifier keys included", async () => {
		const presses: MouseEvent[] = [];
		const view = render((event) => presses.push(event));
		const time = view.querySelector("time") as HTMLElement;
		await userEvent.click(time);
		expect(presses).toHaveLength(1);
		await userEvent.click(time, { modifiers: ["ControlOrMeta"] });
		expect(presses).toHaveLength(2);
		expect(presses[1]?.ctrlKey || presses[1]?.metaKey).toBe(true);
	});

	it("leaves a press alone outside a linked row", async () => {
		container = document.createElement("div");
		document.body.append(container);
		root = createRoot(container);
		let clicks = 0;
		act(() =>
			root?.render(
				<TooltipProvider>
					<div onClick={() => clicks++}>
						<Timestamp value="2026-10-22T14:05:33Z" />
					</div>
				</TooltipProvider>
			)
		);
		await userEvent.click(container.querySelector("time") as HTMLElement);
		expect(clicks).toBe(1);
	});
});
