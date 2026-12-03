import { useSuspenseQuery } from "@tanstack/react-query";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import type { UserListFilters } from "../domain/fetch-user-list";
import { userQueries } from "./user-queries";

type SuspenseOptions = Omit<
	ReturnType<typeof userQueries.list>,
	"queryKey" | "queryFn"
>;

export function useUserList(
	filters: UserListFilters = {},
	opts: SuspenseOptions = {}
) {
	const kitaruApiRuntime = useKitaruApiRuntime();
	const query = useSuspenseQuery({
		...userQueries.list(kitaruApiRuntime, filters),
		...opts,
	});

	return { ...query, userListData: query.data };
}
