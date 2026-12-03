import { describe, expect, it } from "vitest";
import { FetchError } from "@zenml/shared-kitaru/api/domain";
import { isUnknownDeviceError } from "./device-link";

function failed(status: number) {
	return new FetchError({ status, message: "", url: "/api/v1/devices/x" });
}

describe("isUnknownDeviceError", () => {
	it("reads 404 and 422 as an unknown device or code", () => {
		expect(isUnknownDeviceError(failed(404))).toBe(true);
		expect(isUnknownDeviceError(failed(422))).toBe(true);
	});

	it("leaves every other failure to the route's error", () => {
		expect(isUnknownDeviceError(failed(401))).toBe(false);
		expect(isUnknownDeviceError(failed(403))).toBe(false);
		expect(isUnknownDeviceError(failed(400))).toBe(false);
		expect(isUnknownDeviceError(failed(500))).toBe(false);
		expect(isUnknownDeviceError(new Error("offline"))).toBe(false);
	});
});
