import { deviceQueries } from "@/modules/device-verification/business-logic/device-queries";
import {
	isUnknownDeviceError,
	type DeviceLink,
} from "@/modules/device-verification/business-logic/device-link";
import { deviceVerifySearchSchema } from "@/modules/device-verification/domain/device-verify-search";
import { DeviceVerificationError } from "@/modules/device-verification/feature/DeviceVerificationError";
import { DeviceVerificationPage } from "@/modules/device-verification/feature/DeviceVerificationPage";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_mesh/devices/verify")({
	validateSearch: deviceVerifySearchSchema,
	loaderDeps: ({ search: { device_id, user_code } }) => ({
		device_id,
		user_code,
	}),
	loader: async ({ context, deps }): Promise<{ link: DeviceLink }> => {
		const { device_id: deviceId, user_code: userCode } = deps;
		if (!deviceId || !userCode) {
			return { link: { status: "no-code" } };
		}
		try {
			await context.queryClient.ensureQueryData(
				deviceQueries.detail({ deviceId, userCode }, context)
			);
		} catch (error) {
			if (isUnknownDeviceError(error)) {
				return { link: { status: "invalid" } };
			}
			throw error;
		}
		return { link: { status: "ready", deviceId, userCode } };
	},
	head: () => ({
		meta: [{ title: buildPageTitles("Authorize device") }],
	}),
	component: DeviceVerificationPage,
	errorComponent: DeviceVerificationError,
});
