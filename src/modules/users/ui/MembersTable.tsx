import { useMemo, useState, type ReactNode } from "react";
import {
	DataTable,
	type DataColumnDef,
} from "@zenml/hashi/components/DataTable";
import { StatusDot } from "@zenml/hashi/components/StatusDot";
import { TableIdentityCell } from "@zenml/hashi/components/TableIdentityCell";
import { useResizableColumns } from "@zenml/hashi/hooks/use-resizable-columns";
import { fitListColumns } from "@zenml/hashi/lib/fit-list-columns";
import { useElementWidth } from "@zenml/hashi/lib/layout-motion";
import { Avatar, AvatarFallback } from "@zenml/hashi/primitives/avatar";
import { formatDate } from "@zenml/shared-kitaru/utils/time";
import type { KitaruUser } from "../domain/users";
import { memberColumns, type MemberColumnKey } from "./member-columns";
import { initials } from "../domain/initials";

type MembersTableProps = {
	users: KitaruUser[];
	/** Absent on a server that signs nobody in. */
	currentUserId?: string;
	/** The row's ⋯ menu, or nothing for a row that offers no action. */
	renderActions: (user: KitaruUser) => ReactNode;
};

type Sort = { key: MemberColumnKey; direction: "asc" | "desc" };

/** The width of the trailing ⋯ lane: a 28px button and the row's end inset. */
const ACTIONS_WIDTH = 48;

function compare(a: KitaruUser, b: KitaruUser, key: MemberColumnKey) {
	if (key === "name") return a.name.localeCompare(b.name);
	if (key === "status") return Number(a.isActive) - Number(b.isActive);
	return a.createdAt.getTime() - b.createdAt.getTime();
}

export function MembersTable({
	users,
	currentUserId,
	renderActions,
}: MembersTableProps) {
	const [ref, width] = useElementWidth<HTMLDivElement>();
	const { columnWidths, getResizeHandler } = useResizableColumns(memberColumns);
	const [sort, setSort] = useState<Sort>({
		key: "createdAt",
		direction: "desc",
	});

	const rows = useMemo(() => {
		const sign = sort.direction === "asc" ? 1 : -1;
		return [...users].sort((a, b) => sign * compare(a, b, sort.key));
	}, [users, sort]);

	const { shown, slack } = fitListColumns(memberColumns, {
		hidden: new Set(),
		width,
		columnWidths,
		lanes: 40 + ACTIONS_WIDTH,
	});
	const columns: DataColumnDef<KitaruUser>[] = shown.map((column, index) => ({
		...column,
		defaultVisible: true,
		sortable: true,
		resizable: index > 0,
		headerClassName: `px-0 pr-3 text-label font-normal normal-case tracking-normal text-tertiary-foreground ${index === 0 ? "pl-5" : ""} ${column === slack ? "w-auto!" : ""} ${sort.key === column.key ? "font-medium text-foreground" : ""}`,
		cellClassName: `p-0 pr-3 ${index === 0 ? "pl-5" : ""}`,
		render: (user) => (
			<div
				className={`flex max-w-full min-w-0 items-center overflow-hidden ${index === 0 ? "text-cell-lead text-foreground" : "text-value"}`}
			>
				<MemberCell
					user={user}
					column={column.key}
					isCurrentUser={user.id === currentUserId}
				/>
			</div>
		),
	}));
	columns.push({
		key: "actions",
		label: "Actions",
		labelHidden: true,
		defaultWidth: ACTIONS_WIDTH,
		defaultVisible: true,
		resizable: false,
		cellClassName: "p-0 pr-5",
		render: (user) => (
			<span className="flex justify-end opacity-0 focus-within:opacity-100 has-[[data-popup-open]]:opacity-100 [tr:hover_&]:opacity-100">
				{renderActions(user)}
			</span>
		),
	});

	return (
		<div ref={ref} className="[&_table]:min-w-0!">
			<DataTable
				rows={rows}
				rowKey={(user) => user.id}
				columns={columns}
				visibleColumns={new Set(columns.map((column) => column.key))}
				columnWidths={columnWidths}
				getResizeHandler={getResizeHandler}
				sort={{
					key: sort.key,
					direction: sort.direction,
					onSortChange: (next) =>
						setSort((current) => ({
							key: next as MemberColumnKey,
							direction:
								current.key === next && current.direction === "asc"
									? "desc"
									: "asc",
						})),
				}}
				headerRowClassName="bg-secondary [&>th]:h-8 [&>th]:after:bg-muted"
				rowClassName={() => "relative h-14 border-muted"}
				// The list shows its own empty state in place of the table.
				emptyState={{ title: "No members on this page.", description: "" }}
			/>
		</div>
	);
}

function MemberCell({
	user,
	column,
	isCurrentUser,
}: {
	user: KitaruUser;
	column: MemberColumnKey;
	isCurrentUser: boolean;
}) {
	if (column === "name")
		return (
			<TableIdentityCell
				className="max-w-full min-w-0"
				media={
					<Avatar size="sm">
						<AvatarFallback>{initials(user.name)}</AvatarFallback>
					</Avatar>
				}
				title={
					<span className="truncate" title={user.name}>
						{user.name}
					</span>
				}
				meta={
					isCurrentUser && (
						<span className="shrink-0 rounded-sm bg-muted px-1.5 text-label leading-5 text-muted-foreground-text">
							You
						</span>
					)
				}
			/>
		);
	if (column === "status")
		return (
			<span className="flex items-center gap-1.5 text-label text-keycap">
				{user.isActive ? (
					<StatusDot status="completed" />
				) : (
					<span
						aria-hidden
						className="size-[7px] shrink-0 rounded-full border border-tertiary-foreground"
					/>
				)}
				{user.isActive ? "Active" : "Inactive"}
			</span>
		);
	return (
		<span className="truncate text-label text-muted-foreground">
			{formatDate(user.createdAt)}
		</span>
	);
}
