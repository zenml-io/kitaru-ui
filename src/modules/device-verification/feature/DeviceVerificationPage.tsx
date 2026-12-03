import { getRouteApi } from "@tanstack/react-router";
import { MeshFormCard } from "@zenml/shared-kitaru/ui/MeshFormCard";
import { DeviceStatePage } from "../ui/DeviceStatePage";
import { DeviceVerificationFlow } from "./DeviceVerificationFlow";

const route = getRouteApi("/_private/_mesh/devices/verify");

export function DeviceVerificationPage() {
	return (
		<MeshFormCard>
			<DeviceVerificationBody />
		</MeshFormCard>
	);
}

function DeviceVerificationBody() {
	const { link } = route.useLoaderData();

	if (link.status === "no-code") {
		return (
			<DeviceStatePage
				title="This link has no user code"
				body="Open the full link from your terminal, or run the login command again."
			/>
		);
	}
	if (link.status === "invalid") {
		return (
			<DeviceStatePage
				title="This user code isn't valid"
				body="The requested user code doesn't exist."
			/>
		);
	}
	return (
		<DeviceVerificationFlow
			key={`${link.deviceId}:${link.userCode}`}
			deviceId={link.deviceId}
			userCode={link.userCode}
		/>
	);
}
