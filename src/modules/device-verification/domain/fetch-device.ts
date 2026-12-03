import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";
import type { Device } from "@/modules/device-verification/domain/device-verification-types";

export type FetchDeviceArgs = {
	deviceId: string;
	userCode: string;
};

export async function fetchDevice(
	{ deviceId, userCode }: FetchDeviceArgs,
	{ kitaruApiClient }: KitaruApiClientContext
): Promise<Device> {
	const response = await kitaruApiClient.GET("/api/v1/devices/{device_id}", {
		params: {
			path: {
				device_id: deviceId,
			},
			query: {
				user_code: userCode,
			},
		},
	});
	return expectData(response);
}
