import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import { AlertDialog, AlertDialogContent } from "../alert-dialog/alert-dialog";
import {
	Combobox,
	ComboboxContent,
	ComboboxItem,
	ComboboxList,
} from "../combobox/combobox";
import {
	Dialog,
	DialogContent,
	DialogPortal,
	DialogTrigger,
} from "../dialog/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
} from "../dropdown-menu/dropdown-menu";
import { Popover, PopoverContent } from "../popover/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../select/select";
import { Sheet, SheetContent } from "../sheet/sheet";
import { Tooltip, TooltipContent, TooltipProvider } from "../tooltip/tooltip";
import { PortalProvider } from "./portal-provider";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;
let scope: HTMLDivElement | undefined;
let portalTarget: HTMLDivElement | undefined;

type RenderTargets = {
	portalTarget: HTMLDivElement;
	scope: HTMLDivElement;
};

function render(component: (targets: RenderTargets) => ReactNode) {
	const appContainer = document.createElement("div");
	const portalScope = document.createElement("div");
	const destination = document.createElement("div");
	container = appContainer;
	scope = portalScope;
	portalTarget = destination;
	portalScope.dataset.portalScope = "true";
	destination.dataset.portalTarget = "true";
	destination.style.setProperty("--portal-contract-color", "rgb(12, 34, 56)");
	portalScope.append(destination);
	document.body.append(appContainer, portalScope);
	root = createRoot(appContainer);
	act(() =>
		root!.render(component({ portalTarget: destination, scope: portalScope }))
	);
}

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	scope?.remove();
	root = undefined;
	container = undefined;
	scope = undefined;
	portalTarget = undefined;
});

describe("PortalProvider", () => {
	it("keeps every supported overlay path inside the scoped target", async () => {
		render(({ portalTarget }) => (
			<PortalProvider container={portalTarget}>
				<Dialog defaultOpen>
					<DialogContent aria-label="Scoped dialog">Dialog</DialogContent>
				</Dialog>
				<AlertDialog defaultOpen>
					<AlertDialogContent aria-label="Scoped alert dialog" />
				</AlertDialog>
				<TooltipProvider>
					<Tooltip defaultOpen>
						<TooltipContent>Scoped tooltip</TooltipContent>
					</Tooltip>
				</TooltipProvider>
				<DropdownMenu defaultOpen>
					<DropdownMenuContent>
						<DropdownMenuItem>Scoped menu item</DropdownMenuItem>
						<DropdownMenuSub defaultOpen>
							<DropdownMenuSubTrigger>More options</DropdownMenuSubTrigger>
							<DropdownMenuSubContent>
								<DropdownMenuItem>Scoped submenu item</DropdownMenuItem>
							</DropdownMenuSubContent>
						</DropdownMenuSub>
					</DropdownMenuContent>
				</DropdownMenu>
				<Select defaultOpen>
					<SelectTrigger aria-label="Scoped select">
						<SelectValue placeholder="Choose an environment" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="production">Production</SelectItem>
					</SelectContent>
				</Select>
				<Popover defaultOpen>
					<PopoverContent aria-label="Scoped popover">Popover</PopoverContent>
				</Popover>
				<Sheet defaultOpen>
					<SheetContent aria-label="Scoped sheet">Sheet</SheetContent>
				</Sheet>
				<Combobox items={["UTC"]} defaultOpen>
					<ComboboxContent aria-label="Scoped combobox">
						<ComboboxList>
							{(zone: string) => (
								<ComboboxItem key={zone} value={zone}>
									{zone}
								</ComboboxItem>
							)}
						</ComboboxList>
					</ComboboxContent>
				</Combobox>
			</PortalProvider>
		));

		const slots = [
			"dialog-content",
			"alert-dialog-content",
			"tooltip-content",
			"dropdown-menu-content",
			"dropdown-menu-sub-content",
			"select-content",
			"popover-content",
			"sheet-content",
			"combobox-content",
		];

		for (const slot of slots) {
			await expect
				.poll(() => portalTarget?.querySelector(`[data-slot="${slot}"]`))
				.not.toBeNull();
			expect(
				portalTarget!
					.querySelector(`[data-slot="${slot}"]`)
					?.closest("[data-portal-scope]")
			).toBe(scope);
		}

		const dialog = portalTarget!.querySelector<HTMLElement>(
			'[data-slot="dialog-content"]'
		)!;
		dialog.style.color = "var(--portal-contract-color)";
		expect(getComputedStyle(dialog).color).toBe("rgb(12, 34, 56)");
	});

	it("uses the nearest nested provider and lets an explicit portal container win", async () => {
		let nestedTarget: HTMLDivElement;
		let overrideTarget: HTMLDivElement;
		render(({ portalTarget, scope }) => {
			nestedTarget = document.createElement("div");
			overrideTarget = document.createElement("div");
			scope.append(nestedTarget, overrideTarget);
			return (
				<PortalProvider container={portalTarget}>
					<PortalProvider container={nestedTarget}>
						<Dialog defaultOpen>
							<DialogContent aria-label="Nested dialog">Nested</DialogContent>
						</Dialog>
						<Dialog defaultOpen>
							<DialogPortal container={overrideTarget}>
								<span data-slot="explicit-override">Override</span>
							</DialogPortal>
						</Dialog>
					</PortalProvider>
				</PortalProvider>
			);
		});

		await expect
			.poll(() => nestedTarget.querySelector('[data-slot="dialog-content"]'))
			.not.toBeNull();
		await expect
			.poll(() =>
				overrideTarget.querySelector('[data-slot="explicit-override"]')
			)
			.not.toBeNull();
		expect(
			portalTarget!.querySelector('[data-slot="dialog-content"]')
		).toBeNull();
	});

	it("preserves the body fallback, and passes explicit null through to Base UI", async () => {
		render(({ portalTarget }) => (
			<>
				<Dialog defaultOpen>
					<DialogContent aria-label="Body dialog">Body fallback</DialogContent>
				</Dialog>
				<PortalProvider container={portalTarget}>
					<Dialog defaultOpen>
						<DialogPortal container={null}>
							<span data-slot="explicit-null">Explicit null</span>
						</DialogPortal>
					</Dialog>
				</PortalProvider>
			</>
		));

		await expect
			.poll(() => document.body.querySelector('[data-slot="dialog-content"]'))
			.not.toBeNull();
		expect(
			portalTarget!.querySelector('[data-slot="explicit-null"]')
		).toBeNull();
		expect(document.body.textContent).not.toContain("Explicit null");
	});

	it("transfers focus, dismisses with Escape, restores the trigger, and tears down", async () => {
		render(({ portalTarget }) => (
			<PortalProvider container={portalTarget}>
				<Dialog>
					<DialogTrigger render={<button type="button" />}>
						Open dialog
					</DialogTrigger>
					<DialogContent aria-label="Focusable dialog">
						<button type="button">Dismiss overlay</button>
					</DialogContent>
				</Dialog>
			</PortalProvider>
		));

		const trigger = page.getByRole("button", { name: "Open dialog" });
		await act(async () => trigger.click());
		const dismiss = page.getByRole("button", { name: "Dismiss overlay" });
		await expect.poll(() => document.activeElement).toBe(dismiss.element());

		await act(async () => {
			document.dispatchEvent(
				new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
			);
		});
		await expect
			.poll(() => portalTarget?.querySelector('[data-slot="dialog-content"]'))
			.toBeNull();
		await expect.poll(() => document.activeElement).toBe(trigger.element());

		await act(async () => trigger.click());
		await expect
			.poll(() => portalTarget?.querySelector('[data-slot="dialog-content"]'))
			.not.toBeNull();
		act(() => root?.unmount());
		expect(portalTarget!.children).toHaveLength(0);
		root = undefined;
	});
});
