import type { components } from "@zenml/shared-kitaru/api/openapi";
import { parseBackendTimestamp } from "@zenml/shared-kitaru/utils/time";

export type ApiKey = {
	id: string;
	name: string;
	ownerId: string;
	active: boolean;
	lastUsedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
};

export function apiKeyFromApiToDomain(
	apiKey: components["schemas"]["ApiKeyResponse"]
): ApiKey {
	return {
		id: apiKey.id,
		name: apiKey.name,
		ownerId: apiKey.owner_id,
		active: apiKey.active,
		lastUsedAt: apiKey.last_used
			? parseBackendTimestamp(apiKey.last_used)
			: undefined,
		createdAt: parseBackendTimestamp(apiKey.created),
		updatedAt: parseBackendTimestamp(apiKey.updated),
	};
}
