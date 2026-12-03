import { isFetchError } from "@zenml/shared-kitaru/api/domain";

/** What the verify link points at, decided before the page renders. */
export type DeviceLink =
	| { status: "ready"; deviceId: string; userCode: string }
	| { status: "no-code" }
	| { status: "invalid" };

/**
 * The server answers 404 for an unknown device or a wrong user code, and 422
 * for a device id that isn't one. Anything else is the route's error.
 */
export function isUnknownDeviceError(error: unknown): boolean {
	return isFetchError(error) && (error.status === 404 || error.status === 422);
}
