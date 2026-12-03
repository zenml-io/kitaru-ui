import { fetchCurrentUser } from "@/modules/users/domain/fetch-current-user";
import { queryOptions } from "@tanstack/react-query";
import type { KitaruApiRuntime } from "@zenml/shared-kitaru/api";
import { fetchUserList, type UserListFilters } from "../domain/fetch-user-list";

export const userQueryKeys = {
	all: (scopeKey: string) => [scopeKey, "users"] as const,
	list: (scopeKey: string, filters: UserListFilters) =>
		[...userQueryKeys.all(scopeKey), "list", filters] as const,
	current: (scopeKey: string) => [scopeKey, "current-user"] as const,
};

export const userQueries = {
	currentUser: ({ kitaruApiClient, scopeKey }: KitaruApiRuntime) =>
		queryOptions({
			queryKey: userQueryKeys.current(scopeKey),
			queryFn: () => fetchCurrentUser({ kitaruApiClient }),
		}),
	list: (
		{ kitaruApiClient, scopeKey }: KitaruApiRuntime,
		filters: UserListFilters = {}
	) =>
		queryOptions({
			queryKey: userQueryKeys.list(scopeKey, filters),
			queryFn: () => fetchUserList(filters, { kitaruApiClient }),
		}),
};
