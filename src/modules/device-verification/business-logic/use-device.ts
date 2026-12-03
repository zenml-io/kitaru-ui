import { useSuspenseQuery } from "@tanstack/react-query";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import { deviceQueries } from "./device-queries";

type SuspenseOptions = Omit<
	ReturnType<typeof deviceQueries.detail>,
	"queryKey" | "queryFn"
>;

export function useDevice(
	deviceId: string,
	userCode: string,
	opts: SuspenseOptions = {}
) {
	const kitaruApiRuntime = useKitaruApiRuntime();
	const query = useSuspenseQuery({
		...deviceQueries.detail({ deviceId, userCode }, kitaruApiRuntime),
		...opts,
	});

	return { ...query, deviceData: query.data };
}
