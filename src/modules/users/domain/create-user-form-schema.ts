import { z } from "zod";

export const createUserFormSchema = z.object({
	username: z.string().min(1, "Enter a username."),
	email: z.email("Enter a valid email.").or(z.literal("")),
});

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>;
