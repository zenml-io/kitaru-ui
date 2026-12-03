import { act, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { RadioGroup, RadioGroupItem } from "./radio-group";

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

function Choices() {
	const [value, setValue] = useState("first");
	return (
		<form>
			<RadioGroup
				aria-label="Deployment target"
				name="target"
				value={value}
				onValueChange={setValue}
			>
				<label>
					<RadioGroupItem value="first" />
					First target
				</label>
				<label>
					<RadioGroupItem value="unavailable" disabled />
					Unavailable target
				</label>
				<label>
					<RadioGroupItem value="last" />
					Last target
				</label>
			</RadioGroup>
		</form>
	);
}

it("exposes named choices and submits only the controlled selection", async () => {
	render(<Choices />);
	await expect
		.element(page.getByRole("radiogroup", { name: "Deployment target" }))
		.toBeInTheDocument();
	const first = page.getByRole("radio", { name: "First target" });
	const last = page.getByRole("radio", { name: "Last target" });
	await expect.element(first).toBeChecked();
	await act(async () => {
		await page.getByText("Last target", { exact: true }).click();
	});
	await expect.element(last).toBeChecked();
	await expect.element(first).not.toBeChecked();
	expect(new FormData(container!.querySelector("form")!).get("target")).toBe(
		"last"
	);
	await expect
		.element(page.getByRole("radio", { name: "Unavailable target" }))
		.toBeDisabled();
});

it("supports arrow-key selection while skipping disabled choices", async () => {
	render(<Choices />);
	await act(async () => {
		await page.getByText("First target", { exact: true }).click();
	});
	await act(async () => {
		await userEvent.keyboard("{ArrowDown}");
	});
	await expect
		.element(page.getByRole("radio", { name: "Last target" }))
		.toBeChecked();
	await act(async () => {
		await userEvent.keyboard("{ArrowUp}");
	});
	await expect
		.element(page.getByRole("radio", { name: "First target" }))
		.toBeChecked();
});
