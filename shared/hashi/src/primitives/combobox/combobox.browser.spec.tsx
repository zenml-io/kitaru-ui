import { act, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
	ComboboxValue,
} from "./combobox";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root | undefined;
let container: HTMLDivElement | undefined;
function render(component: ReactNode) {
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() => root!.render(component));
}
afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
	container = undefined;
});
const options = [
	{ value: "a1", label: "Apple" },
	{ value: "p2", label: "Pear" },
	{ value: "o3", label: "Orange" },
];
function Choices({ disabled = false }: { disabled?: boolean }) {
	const [value, setValue] = useState<(typeof options)[number] | null>(
		options[0]
	);
	return (
		<form>
			<Combobox
				items={options}
				value={value}
				onValueChange={setValue}
				name="fruit"
				disabled={disabled}
			>
				<ComboboxTrigger aria-label="Choose fruit">
					<ComboboxValue />
				</ComboboxTrigger>
				<ComboboxContent aria-label="Fruit options">
					<ComboboxInput aria-label="Search fruits" />
					<ComboboxEmpty>No fruit found.</ComboboxEmpty>
					<ComboboxList>
						{(item: (typeof options)[number]) => (
							<ComboboxItem
								value={item}
								key={item.value}
								disabled={item.value === "p2"}
							>
								{item.label}
							</ComboboxItem>
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
		</form>
	);
}
it("filters labels and commits the object's stable form value", async () => {
	render(<Choices />);
	await act(async () => {
		await page.getByRole("combobox", { name: "Choose fruit" }).click();
	});
	await expect
		.element(page.getByRole("option", { name: "Apple" }))
		.toBeVisible();
	await expect
		.element(page.getByRole("option", { name: "Pear" }))
		.toBeVisible();
	await expect
		.element(page.getByRole("option", { name: "Orange" }))
		.toBeVisible();
	await expect
		.element(page.getByRole("dialog", { name: "Fruit options" }))
		.toBeVisible();
	const input = page.getByRole("combobox", { name: "Search fruits" });
	await act(async () => {
		await input.fill("ora");
	});
	await expect
		.element(page.getByRole("option", { name: "Apple" }))
		.not.toBeInTheDocument();
	await act(async () => {
		await page.getByRole("option", { name: "Orange" }).click();
	});
	expect(new FormData(container!.querySelector("form")!).get("fruit")).toBe(
		"o3"
	);
	await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
	await expect
		.element(page.getByRole("combobox", { name: "Choose fruit" }))
		.toHaveFocus();
	await expect
		.element(page.getByRole("combobox", { name: "Choose fruit" }))
		.toHaveTextContent("Orange");
});
it("announces empty results and restores trigger focus on Escape", async () => {
	render(<Choices />);
	const trigger = page.getByRole("combobox", { name: "Choose fruit" });
	await act(async () => {
		await trigger.click();
	});
	await act(async () => {
		await page.getByRole("combobox", { name: "Search fruits" }).fill("missing");
	});
	await expect.element(page.getByText("No fruit found.")).toBeVisible();
	await act(async () => {
		await userEvent.keyboard("{Escape}");
	});
	await expect.element(trigger).toHaveFocus();
	expect(new FormData(container!.querySelector("form")!).get("fruit")).toBe(
		"a1"
	);
});
it("skips disabled options during keyboard selection", async () => {
	render(<Choices />);
	await act(async () => {
		await page.getByRole("combobox", { name: "Choose fruit" }).click();
	});
	await expect
		.element(page.getByRole("option", { name: "Pear" }))
		.toHaveAttribute("aria-disabled", "true");
	await act(async () => {
		await page.getByRole("combobox", { name: "Search fruits" }).fill("Pear");
	});
	await act(async () => {
		await userEvent.keyboard("{ArrowDown}{Enter}");
	});
	expect(new FormData(container!.querySelector("form")!).get("fruit")).toBe(
		"a1"
	);
	await act(async () => {
		await page.getByRole("combobox", { name: "Search fruits" }).fill("ora");
	});
	await act(async () => {
		await userEvent.keyboard("{ArrowDown}{Enter}");
	});
	expect(new FormData(container!.querySelector("form")!).get("fruit")).toBe(
		"o3"
	);
	await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
	await expect
		.element(page.getByRole("combobox", { name: "Choose fruit" }))
		.toHaveFocus();
});
it("does not open when disabled", async () => {
	render(<Choices disabled />);
	await expect
		.element(page.getByRole("combobox", { name: "Choose fruit" }))
		.toBeDisabled();
	await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
});
