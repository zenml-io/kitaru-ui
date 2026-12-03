import { describe, expect, it } from "vitest";
import { changePasswordFormSchema } from "./change-password-form-schema";

function issues(values: Record<string, string>) {
	const result = changePasswordFormSchema.safeParse(values);
	return result.success
		? []
		: result.error.issues.map(({ path, message }) => ({
				path: path.join("."),
				message,
			}));
}

describe("changePasswordFormSchema", () => {
	it("asks for every field", () => {
		expect(
			issues({ oldPassword: "", password: "", passwordConfirmation: "" })
		).toEqual([
			{ path: "oldPassword", message: "Enter your current password." },
			{ path: "password", message: "Enter a new password." },
			{ path: "passwordConfirmation", message: "Confirm your new password." },
		]);
	});

	it("puts a mismatch on the confirmation", () => {
		expect(
			issues({
				oldPassword: "old",
				password: "new-password",
				passwordConfirmation: "new-passw0rd",
			})
		).toEqual([
			{ path: "passwordConfirmation", message: "Passwords do not match." },
		]);
	});

	it("accepts a matching confirmation", () => {
		expect(
			issues({
				oldPassword: "old",
				password: "new-password",
				passwordConfirmation: "new-password",
			})
		).toEqual([]);
	});
});
