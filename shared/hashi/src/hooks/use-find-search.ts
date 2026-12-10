import { useEffect, useState } from "react";
import type {
	FindOrAskItem,
	FindOrAskProps,
	useFindOrAskState,
} from "../components/FindOrAsk/FindOrAsk";

type FindOrAskState = ReturnType<typeof useFindOrAskState>;

/** Rows per type on All, and on a tab of one type. */
export const ALL_PAGE_SIZE = 5;
export const TAB_PAGE_SIZE = 25;
/** Server search starts at this many characters; shorter queries filter Recent and Go to. */
const MIN_SEARCH_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 200;

export function matchesQuery(query: string, ...texts: (string | undefined)[]) {
	const needle = query.trim().toLowerCase();
	return !needle || texts.some((text) => text?.toLowerCase().includes(needle));
}

function useDebouncedValue<T>(value: T, delay: number) {
	const [debounced, setDebounced] = useState(value);
	useEffect(() => {
		const timeout = setTimeout(() => setDebounced(value), delay);
		return () => clearTimeout(timeout);
	}, [value, delay]);
	return debounced;
}

/**
 * What a palette asks its servers for: on All, the query once it is long enough and has settled; on a tab of one
 * type, its first page whatever was typed.
 */
export function useFindSearch(
	state: Pick<FindOrAskState, "open" | "query" | "tab">
) {
	const typed = state.query.trim();
	const term = useDebouncedValue(typed, SEARCH_DEBOUNCE_MS);
	const singleType = state.tab !== "all";
	const searching = typed.length >= MIN_SEARCH_LENGTH;
	const name = term.length >= MIN_SEARCH_LENGTH ? term : undefined;
	return {
		/** Whether All lists results rather than Recent and Go to */
		searching,
		singleType,
		/** Whether a type's list can show on this tab, so only those are fetched */
		shows: (type: string) =>
			state.open &&
			(singleType ? state.tab === type : searching && name !== undefined),
		/** The name filter for server search, once settled */
		name,
		size: singleType ? TAB_PAGE_SIZE : ALL_PAGE_SIZE,
		/** Typing that the debounced searches have not caught up with yet */
		pending: (searching || singleType) && typed !== term,
	};
}

export type FindSearch = ReturnType<typeof useFindSearch>;

/**
 * Error when a shown list fails; pending while one has nothing yet; loading while typing has not settled or results
 * kept from the search before stand in. A refresh behind results already shown is no wait.
 */
export function findStatus(
	lists: readonly {
		isLoading: boolean;
		isError: boolean;
		isFetching?: boolean;
		isPlaceholderData?: boolean;
	}[],
	pending = false
): FindOrAskProps["status"] {
	if (lists.some((list) => list.isError)) return "error";
	if (lists.some((list) => list.isLoading)) return "pending";
	if (
		pending ||
		lists.some((list) => list.isFetching && list.isPlaceholderData)
	)
		return "loading";
	return undefined;
}

/** The last row of a list of one type that has more than it shows. */
export function moreItem(
	noun: string,
	label: string,
	onSelect: () => void
): FindOrAskItem {
	return {
		id: `more:${noun}`,
		label: `Showing first ${TAB_PAGE_SIZE} ${noun}`,
		description: `Open ${label} to see all`,
		onSelect,
	};
}
