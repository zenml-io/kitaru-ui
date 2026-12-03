import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";
import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import { userFromApiToDomain } from "./users";

export async function updateAccountMetadata(
	accountId: string,
	metadata: Record<string, unknown>,
	{ kitaruApiClient }: KitaruApiClientContext
) {
	const response = await kitaruApiClient.PATCH("/api/v1/users/{account_id}", {
		params: { path: { account_id: accountId } },
		body: { metadata },
	});
	return userFromApiToDomain(expectData(response));
}
