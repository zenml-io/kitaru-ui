import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CreateApiKeyFormContainer } from "./CreateApiKeyFormContainer";

afterEach(cleanup);

function setup(onCreate = vi.fn(async () => {})) {
	render(<CreateApiKeyFormContainer onCreate={onCreate} onCancel={vi.fn()} />);
	return {
		onCreate,
		name: screen.getByLabelText("Name"),
		submit: screen.getByRole("button", { name: "Create API key" }),
	};
}

function describedBy(element: HTMLElement) {
	const id = element.getAttribute("aria-describedby");
	return id ? document.getElementById(id)?.textContent : undefined;
}

describe("CreateApiKeyFormContainer", () => {
	it("a failed submit shows the error, focuses the field and doesn't create", async () => {
		const user = userEvent.setup();
		const { onCreate, name, submit } = setup();
		expect(name.getAttribute("aria-invalid")).toBeNull();
		expect(submit.hasAttribute("disabled")).toBe(false);

		await user.type(name, "   ");
		await user.click(submit);

		await waitFor(() => expect(describedBy(name)).toBe("Enter a name."));
		expect(document.activeElement).toBe(name);
		expect(onCreate).not.toHaveBeenCalled();

		await user.type(name, "ci");
		await waitFor(() => expect(describedBy(name)).toBeUndefined());
	});

	it("creates with the trimmed name", async () => {
		const user = userEvent.setup();
		const { onCreate, name, submit } = setup();
		await user.type(name, "  ci-production ");
		await user.click(submit);

		await waitFor(() =>
			expect(onCreate).toHaveBeenCalledWith({ name: "ci-production" })
		);
	});

	it("shows a server error and stays open", async () => {
		const user = userEvent.setup();
		const { name, submit } = setup(
			vi.fn(async () => {
				throw new Error("offline");
			})
		);
		await user.type(name, "ci");
		await user.click(submit);

		expect((await screen.findByRole("alert")).textContent).toBeTruthy();
		expect((name as HTMLInputElement).value).toBe("ci");
	});
});
