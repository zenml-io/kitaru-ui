import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CreateUserFormContainer } from "./CreateUserFormContainer";

afterEach(cleanup);

function setup(onInvite = vi.fn(async () => {})) {
	render(<CreateUserFormContainer onInvite={onInvite} onCancel={vi.fn()} />);
	return {
		onInvite,
		username: screen.getByLabelText("Username"),
		email: screen.getByLabelText("Email (optional)"),
		submit: screen.getByRole("button", { name: "Invite" }),
	};
}

function describedBy(element: HTMLElement) {
	const id = element.getAttribute("aria-describedby");
	return id ? document.getElementById(id)?.textContent : undefined;
}

describe("CreateUserFormContainer", () => {
	it("a failed submit shows the error, focuses the field and doesn't invite", async () => {
		const user = userEvent.setup();
		const { onInvite, username, email, submit } = setup();
		expect(username.getAttribute("aria-invalid")).toBeNull();
		expect(submit.hasAttribute("disabled")).toBe(false);

		await user.type(email, "not-an-email");
		await user.click(submit);

		await waitFor(() =>
			expect(describedBy(username)).toBe("Enter a username.")
		);
		expect(describedBy(email)).toBe("Enter a valid email.");
		expect(document.activeElement).toBe(username);
		expect(onInvite).not.toHaveBeenCalled();

		await user.type(username, "john");
		await waitFor(() => expect(describedBy(username)).toBeUndefined());
	});

	it("invites with the typed values", async () => {
		const user = userEvent.setup();
		const { onInvite, username, submit } = setup();
		await user.type(username, "john");
		await user.click(submit);

		await waitFor(() =>
			expect(onInvite).toHaveBeenCalledWith({ username: "john", email: "" })
		);
	});

	it("shows a server error and stays open", async () => {
		const user = userEvent.setup();
		const { username, submit } = setup(
			vi.fn(async () => {
				throw new Error("offline");
			})
		);
		await user.type(username, "john");
		await user.click(submit);

		expect((await screen.findByRole("alert")).textContent).toBeTruthy();
		expect((username as HTMLInputElement).value).toBe("john");
	});
});
