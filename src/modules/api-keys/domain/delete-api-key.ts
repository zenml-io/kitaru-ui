import { expectOptionalData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";

export type DeleteApiKeyPayload = {
	apiKeyId: string;
};

export async function deleteApiKeyRequest(
	payload: DeleteApiKeyPayload,
	{ kitaruApiClient }: KitaruApiClientContext
): Promise<void> {
	const response = await kitaruApiClient.DELETE(
		"/api/v1/api-keys/{api_key_id}",
		{
			params: {
				path: { api_key_id: payload.apiKeyId },
			},
		}
	);
	expectOptionalData(response);
}
