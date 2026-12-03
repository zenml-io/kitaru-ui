import { z } from "zod";

export const changePasswordFormSchema = z
	.object({
		oldPassword: z.string().min(1, "Enter your current password."),
		password: z.string().min(1, "Enter a new password."),
		passwordConfirmation: z.string().min(1, "Confirm your new password."),
	})
	.superRefine(({ password, passwordConfirmation }, context) => {
		if (passwordConfirmation && password !== passwordConfirmation) {
			context.addIssue({
				code: "custom",
				path: ["passwordConfirmation"],
				message: "Passwords do not match.",
			});
		}
	});

export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;
