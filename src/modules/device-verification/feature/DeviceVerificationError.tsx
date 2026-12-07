import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@zenml/hashi/primitives/button";
import { MeshFormCard } from "@zenml/shared-kitaru/ui/MeshFormCard";
import { DeviceStatePage } from "../ui/DeviceStatePage";

/** A failed device load, kept in the device login card rather than the app's full-page error. */
export function DeviceVerificationError({ error }: ErrorComponentProps) {
	const router = useRouter();
	return (
		<MeshFormCard>
			<DeviceStatePage
				title="Something went wrong!"
				body={error instanceof Error ? error.message : ""}
				tone="error"
			>
				{/* Invalidating reruns the loader that threw, and resets this boundary. */}
				<Button
					type="button"
					size="lg"
					className="w-full"
					onClick={() => void router.invalidate()}
				>
					Try again
				</Button>
			</DeviceStatePage>
		</MeshFormCard>
	);
}
