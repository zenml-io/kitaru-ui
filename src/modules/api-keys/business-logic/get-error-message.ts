import { getErrorMessage as getApiErrorMessage } from "@zenml/shared-kitaru/api/utils/error-message";

/** The api-keys API answers 409 and 404 with a bare status, so name them here. */
export function getErrorMessage(error: unknown, fallback: string): string {
	return getApiErrorMessage(error, fallback, {
		409: "An API key with this name already exists.",
		404: "This API key no longer exists.",
	});
}
