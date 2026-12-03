import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";

import { apiKeyFromApiToDomain, type ApiKey } from "./api-key";

export type CreateApiKeyPayload = {
	name: string;
};

/** The plaintext key is returned by create only, so it is never part of {@link ApiKey}. */
export type IssuedApiKey = {
	apiKey: ApiKey;
	plaintextKey: string;
};

export async function createApiKeyRequest(
	payload: CreateApiKeyPayload,
	{ kitaruApiClient }: KitaruApiClientContext
): Promise<IssuedApiKey> {
	const response = await kitaruApiClient.POST("/api/v1/api-keys", {
		body: { name: payload.name },
	});
	const data = expectData(response);
	return { apiKey: apiKeyFromApiToDomain(data), plaintextKey: data.key };
}
