import { fetchDevice } from "@/modules/device-verification/domain/fetch-device";
import { queryOptions } from "@tanstack/react-query";
import type { KitaruApiRuntime } from "@zenml/shared-kitaru/api";

export type DeviceDetailQueryArgs = {
	deviceId: string;
	userCode: string;
};

export const deviceQueryKeys = {
	all: (scopeKey: string) => [scopeKey, "device"] as const,
	detail: (scopeKey: string, deviceId: string, userCode: string) =>
		[...deviceQueryKeys.all(scopeKey), deviceId, userCode] as const,
};

export const deviceQueries = {
	detail: (
		{ deviceId, userCode }: DeviceDetailQueryArgs,
		{ kitaruApiClient, scopeKey }: KitaruApiRuntime
	) =>
		queryOptions({
			queryKey: deviceQueryKeys.detail(scopeKey, deviceId, userCode),
			queryFn: () => fetchDevice({ deviceId, userCode }, { kitaruApiClient }),
		}),
};
