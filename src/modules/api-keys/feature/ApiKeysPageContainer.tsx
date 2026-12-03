import { useQueryClient } from "@tanstack/react-query";
import { TableFooter } from "@zenml/hashi/components/TableFooter";
import { Button } from "@zenml/hashi/primitives/button";
import { useCursorStack } from "@zenml/shared-kitaru/business-logic/use-cursor-stack";
import { useManualRefresh } from "@zenml/shared-kitaru/business-logic/use-manual-refresh";
import { useKitaruContext } from "@zenml/shared-kitaru/contexts";
import { RefreshButton } from "@zenml/shared-kitaru/ui/RefreshButton";
import { SettingsList } from "@zenml/shared-kitaru/ui/SettingsList";
import { Plus } from "lucide-react";
import { startTransition, useDeferredValue, useState } from "react";
import { apiKeyQueryKeys } from "../business-logic/api-key-queries";
import { apiKeysListSearchToFilters } from "../business-logic/api-key-search";
import { useApiKeys } from "../business-logic/use-api-keys";
import { useDebouncedSearch } from "@zenml/shared-kitaru/business-logic/use-debounced-search";
import type { ApiKeysListSearch } from "../domain/api-keys-list-search";
import { ApiKeysTable } from "../ui/ApiKeysTable";
import { ApiKeyActionsContainer } from "./ApiKeyActionsContainer";
import { ApiKeyActiveToggleContainer } from "./ApiKeyActiveToggleContainer";
import { CreateApiKeyDialogContainer } from "./CreateApiKeyDialogContainer";

type ApiKeysPageContainerProps = {
	/** The list's URL state. */
	search: ApiKeysListSearch;
	updateSearch: (next: Partial<ApiKeysListSearch>) => void;
};

export function ApiKeysPageContainer({
	search: urlSearch,
	updateSearch,
}: ApiKeysPageContainerProps) {
	const [isCreateOpen, setIsCreateOpen] = useState(false);
	// A new search loads behind the rows already on screen rather than
	// suspending the page, so the search being typed into stays put.
	const search = useDeferredValue(urlSearch);
	const nameSearch = useDebouncedSearch(urlSearch.name, (name) =>
		updateSearch({ name })
	);
	const paging = useCursorStack(JSON.stringify(search));
	const { scopeKey } = useKitaruContext();
	const queryClient = useQueryClient();
	const { refresh, isPending: isRefreshing } = useManualRefresh(() =>
		queryClient.invalidateQueries({ queryKey: apiKeyQueryKeys.all(scopeKey) })
	);

	const { apiKeysData } = useApiKeys({
		...apiKeysListSearchToFilters(search),
		cursor: paging.cursor,
	});
	const { items, nextCursor } = apiKeysData;

	return (
		<>
			<SettingsList
				title="API keys"
				action={
					<Button onClick={() => setIsCreateOpen(true)}>
						<Plus aria-hidden />
						Create API key
					</Button>
				}
				search={{
					label: "Search keys",
					value: nameSearch.shown,
					onChange: nameSearch.write,
				}}
				toolbarEnd={
					<RefreshButton
						compact="icon"
						isLoading={isRefreshing}
						onClick={refresh}
					/>
				}
				empty={
					items.length > 0
						? undefined
						: search.name
							? {
									title: "No keys match your search.",
									action: (
										<Button variant="outline" onClick={nameSearch.clear}>
											Clear search
										</Button>
									),
								}
							: paging.hasPrevious
								? {
										title: "No API keys on this page.",
										description: "Go back a page to see the keys before it.",
									}
								: {
										title: "No API keys yet.",
										description:
											"Create one to connect a client to this workspace.",
									}
				}
				footer={
					<TableFooter
						updated={null}
						onPrevious={
							paging.hasPrevious
								? () => startTransition(paging.toPrevious)
								: undefined
						}
						onNext={
							nextCursor
								? () => startTransition(() => paging.toNext(nextCursor))
								: undefined
						}
					/>
				}
			>
				<ApiKeysTable
					apiKeys={items}
					renderActive={(apiKey) => (
						<ApiKeyActiveToggleContainer apiKey={apiKey} />
					)}
					renderActions={(apiKey) => <ApiKeyActionsContainer apiKey={apiKey} />}
				/>
			</SettingsList>
			<CreateApiKeyDialogContainer
				open={isCreateOpen}
				onOpenChange={setIsCreateOpen}
			/>
		</>
	);
}
