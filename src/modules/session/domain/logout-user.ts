import { clearAuthToken } from "@/shared/api/utils/auth-token";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";

export async function logoutUser({
	kitaruApiClient,
}: KitaruApiClientContext): Promise<void> {
	try {
		await kitaruApiClient.POST("/api/v1/logout", {});
	} catch {
		// Best-effort server logout; the local token is cleared regardless so the
		// user ends up signed out even if the request fails (e.g. token expired).
	}
	clearAuthToken();
}
