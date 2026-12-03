import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";

import { apiKeyFromApiToDomain } from "./api-key";

export type UpdateApiKeyPayload = {
	apiKeyId: string;
	active: boolean;
};

export async function updateApiKeyRequest(
	payload: UpdateApiKeyPayload,
	{ kitaruApiClient }: KitaruApiClientContext
) {
	const response = await kitaruApiClient.PATCH(
		"/api/v1/api-keys/{api_key_id}",
		{
			params: {
				path: { api_key_id: payload.apiKeyId },
			},
			body: { active: payload.active },
		}
	);
	return apiKeyFromApiToDomain(expectData(response));
}
