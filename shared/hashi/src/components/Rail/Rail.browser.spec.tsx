import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";

import { Rail, RailItem } from "./Rail";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;

afterEach(() => {
	act(() => root?.unmount());
	document.body.replaceChildren();
});

function render(children: React.ReactNode) {
	const container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() => root!.render(<Rail>{children}</Rail>));
}

const tooltip = () =>
	document.querySelector<HTMLElement>('[data-slot="tooltip-content"]');

it("names a link tile in a tooltip on hover and on focus", async () => {
	render(
		<>
			<RailItem
				label="Runs"
				icon={<span>R</span>}
				render={<a href="#runs" />}
			/>
			<RailItem
				label="Models"
				icon={<span>M</span>}
				render={<a href="#models" />}
			/>
		</>
	);
	const runs = document.querySelector<HTMLElement>('[aria-label="Runs"]')!;
	await userEvent.hover(runs);
	await vi.waitFor(() => expect(tooltip()).toHaveTextContent("Runs"));

	await userEvent.unhover(runs);
	await userEvent.keyboard("{Tab}{Tab}");
	expect(document.activeElement).toHaveAttribute("aria-label", "Models");
	await vi.waitFor(() => expect(tooltip()).toHaveTextContent("Models"));
});

it("keeps the tooltip shut while the tile's menu is open", async () => {
	render(
		<DropdownMenu>
			<RailItem
				label="Workspace"
				icon={<span>W</span>}
				render={<DropdownMenuTrigger />}
			/>
			<DropdownMenuContent>
				<DropdownMenuItem>Switch</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
	const tile = document.querySelector<HTMLElement>('[aria-label="Workspace"]')!;
	await userEvent.click(tile);
	await vi.waitFor(() =>
		expect(document.querySelector('[role="menu"]')).not.toBeNull()
	);
	await userEvent.hover(tile);
	await new Promise((resolve) => setTimeout(resolve, 300));
	expect(tooltip()).toBeNull();
});

it("draws a disabled tile as an inert, focusable button whose tooltip says why", async () => {
	const onClick = vi.fn();
	render(
		<RailItem
			label="Pipelines"
			icon={<span>P</span>}
			render={<a href="#pipelines" />}
			disabled
			note="Open a project first"
			onClick={onClick}
		/>
	);
	const tile = document.querySelector<HTMLElement>('[aria-label="Pipelines"]')!;
	expect(tile.tagName).toBe("BUTTON");
	expect(tile).not.toHaveAttribute("href");
	expect(tile).toHaveAttribute("aria-disabled", "true");
	act(() => tile.click());
	expect(onClick).not.toHaveBeenCalled();
	await userEvent.keyboard("{Tab}");
	expect(document.activeElement).toBe(tile);
	await vi.waitFor(() =>
		expect(tooltip()).toHaveTextContent("PipelinesOpen a project first")
	);
});
