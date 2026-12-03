import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";
import { userFromApiToDomain, type KitaruUser } from "./users";

/**
 * Accounts are never erased, only barred from authenticating. The response
 * mints a fresh activation token so the account can be brought back, but
 * nothing in the UI hands that token out yet.
 */
export async function deactivateUserRequest(
	{ accountId }: { accountId: string },
	{ kitaruApiClient }: KitaruApiClientContext
): Promise<KitaruUser> {
	const response = await kitaruApiClient.POST(
		"/api/v1/users/{account_id}/deactivate",
		{
			params: { path: { account_id: accountId } },
		}
	);
	return userFromApiToDomain(expectData(response));
}
