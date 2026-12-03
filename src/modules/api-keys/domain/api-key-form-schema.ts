import { z } from "zod";

export const apiKeyFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Enter a name.")
		.max(255, "Use 255 characters or fewer."),
});

export type ApiKeyFormValues = z.infer<typeof apiKeyFormSchema>;
