import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";
import {
	contains,
	type NameOnlyFilterField,
} from "@zenml/shared-kitaru/api/domain/filter";
import {
	cursorPageFromApiToDomain,
	DEFAULT_PAGE_SIZE,
	type CursorPage,
	type CursorPageParams,
} from "@zenml/shared-kitaru/api/domain/cursor-page";
import { userFromApiToDomain, type KitaruUser } from "./users";

export type UserListFilters = CursorPageParams & {
	/** Matched server-side, and case-sensitively — the API compiles it to LIKE. */
	name?: string;
};

export async function fetchUserList(
	filters: UserListFilters,
	{ kitaruApiClient }: KitaruApiClientContext
): Promise<CursorPage<KitaruUser>> {
	const response = await kitaruApiClient.GET("/api/v1/accounts", {
		params: {
			query: {
				filter: contains<NameOnlyFilterField>("name", filters.name),
				cursor: filters.cursor,
				size: filters.size ?? DEFAULT_PAGE_SIZE,
				sort: filters.sort,
			},
		},
	});
	return cursorPageFromApiToDomain(expectData(response), userFromApiToDomain);
}
