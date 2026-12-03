import { TableFooter } from "@zenml/hashi/components/TableFooter";
import { Button } from "@zenml/hashi/primitives/button";
import { useCursorStack } from "@zenml/shared-kitaru/business-logic/use-cursor-stack";
import { useManualRefresh } from "@zenml/shared-kitaru/business-logic/use-manual-refresh";
import { RefreshButton } from "@zenml/shared-kitaru/ui/RefreshButton";
import { SettingsList } from "@zenml/shared-kitaru/ui/SettingsList";
import { startTransition, useDeferredValue, useState } from "react";
import { useServerInfo } from "@/modules/root/business-logic/use-server-info";
import { useDebouncedValue } from "@/shared/business-logic/use-debounced-value";
import { useCurrentUser } from "../business-logic/use-current-user";
import { useUserList } from "../business-logic/use-user-list";
import { MembersTable } from "../ui/MembersTable";
import { CreateUserDialogContainer } from "./CreateUserDialogContainer";
import { MemberActionsContainer } from "./MemberActionsContainer";

export function MembersListPageContainer() {
	const [searchValue, setSearchValue] = useState("");
	const [isInviteOpen, setIsInviteOpen] = useState(false);
	// Deferred so a settling search keeps the current page on screen instead of
	// dropping the whole list into the route's suspense fallback.
	const searchFilter = useDeferredValue(useDebouncedValue(searchValue, 300));
	const paging = useCursorStack(searchFilter);

	const { currentUserData: currentUser } = useCurrentUser();
	const { serverInfoData } = useServerInfo();
	const { userListData, refetch } = useUserList({
		name: searchFilter || undefined,
		cursor: paging.cursor,
	});
	const { refresh, isPending: isRefreshing } = useManualRefresh(refetch);
	const { nextCursor } = userListData;

	// Account writes are rejected with a 403 anywhere but a server that owns its
	// own accounts, so there is nothing to offer outside the local scheme.
	const canManageAccounts = serverInfoData.authScheme === "local";

	return (
		<>
			<SettingsList
				title="Members"
				action={
					canManageAccounts && (
						<Button onClick={() => setIsInviteOpen(true)}>Invite</Button>
					)
				}
				search={{
					label: "Search members",
					value: searchValue,
					onChange: setSearchValue,
				}}
				toolbarEnd={
					<RefreshButton
						compact="icon"
						isLoading={isRefreshing}
						onClick={refresh}
					/>
				}
				empty={
					userListData.items.length === 0
						? {
								title: "No members match your search.",
								action: searchValue && (
									<Button variant="outline" onClick={() => setSearchValue("")}>
										Clear search
									</Button>
								),
							}
						: undefined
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
				<MembersTable
					users={userListData.items}
					currentUserId={currentUser?.id}
					renderActions={(member) =>
						// The API refuses to deactivate the calling account, and
						// refuses every account write outside the local auth scheme.
						canManageAccounts &&
						member.isActive &&
						member.id !== currentUser?.id && (
							<MemberActionsContainer member={member} />
						)
					}
				/>
			</SettingsList>
			{canManageAccounts && (
				<CreateUserDialogContainer
					open={isInviteOpen}
					onOpenChange={setIsInviteOpen}
				/>
			)}
		</>
	);
}
