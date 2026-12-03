import { z } from "zod";

// The router parses search values as JSON, so an all-digit code arrives as a
// number. A missing or unusable value reads as absent, and the page says the
// link is incomplete instead of the router failing.
const searchCode = z
	.union([z.string(), z.number().transform(String)])
	.pipe(z.string().trim().min(1))
	.optional()
	.catch(undefined);

export const deviceVerifySearchSchema = z.object({
	device_id: searchCode,
	user_code: searchCode,
});
