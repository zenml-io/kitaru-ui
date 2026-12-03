import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { page } from "vitest/browser";

import { Input } from "@zenml/hashi/primitives/input";

import { Field } from "./Field";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;

afterEach(() => {
	act(() => root?.unmount());
	document.body.replaceChildren();
});

function render(error?: string) {
	const container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() =>
		root!.render(
			<Field label="Name" help="Shown in the list." error={error}>
				{(id, control) => <Input id={id} {...control} />}
			</Field>
		)
	);
}

it("describes the control by its help, then by an error that replaces it", async () => {
	render();
	const input = page.getByRole("textbox", { name: "Name" });
	await expect.element(input).toHaveAccessibleDescription("Shown in the list.");
	await expect.element(input).not.toHaveAttribute("aria-invalid");
	act(() => root!.unmount());
	document.body.replaceChildren();

	render("Enter a name.");
	await expect.element(input).toHaveAttribute("aria-invalid", "true");
	await expect.element(input).toHaveAccessibleDescription("Enter a name.");
	await expect
		.element(page.getByRole("alert"))
		.toHaveTextContent("Enter a name.");
	await expect
		.element(page.getByText("Shown in the list."))
		.not.toBeInTheDocument();
});
