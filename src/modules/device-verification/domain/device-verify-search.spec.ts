import { describe, expect, it } from "vitest";
import { deviceVerifySearchSchema } from "./device-verify-search";

describe("deviceVerifySearchSchema", () => {
	it("keeps the link's device id and user code", () => {
		expect(
			deviceVerifySearchSchema.parse({ device_id: "d-1", user_code: "AB12" })
		).toEqual({ device_id: "d-1", user_code: "AB12" });
	});

	it("reads an all-digit code the router parsed as a number", () => {
		expect(
			deviceVerifySearchSchema.parse({ device_id: "d-1", user_code: 1234 })
		).toEqual({ device_id: "d-1", user_code: "1234" });
	});

	it("treats a missing, blank or unusable value as absent", () => {
		expect(deviceVerifySearchSchema.parse({})).toEqual({
			device_id: undefined,
			user_code: undefined,
		});
		expect(
			deviceVerifySearchSchema.parse({ device_id: " ", user_code: { a: 1 } })
		).toEqual({ device_id: undefined, user_code: undefined });
	});
});
