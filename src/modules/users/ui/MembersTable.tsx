import { useMemo, useState, type ReactNode } from "react";
import {
	DataTable,
	type DataColumnDef,
} from "@zenml/hashi/components/DataTable";
import { StatusPill } from "@zenml/hashi/components/StatusPill";
import { TableIdentityCell } from "@zenml/hashi/components/TableIdentityCell";
import { useResizableColumns } from "@zenml/hashi/hooks/use-resizable-columns";
import { fitListColumns } from "@zenml/hashi/lib/fit-list-columns";
import { Avatar, AvatarFallback } from "@zenml/hashi/primitives/avatar";
import { Badge } from "@zenml/hashi/primitives/badge";
import { Timestamp } from "@zenml/hashi/components/Timestamp";
import { shortId } from "@zenml/shared-kitaru/utils/short-id";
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
		columnWidths,
	});
	const columns: DataColumnDef<KitaruUser>[] = shown.map((column, index) => ({
		...column,
		defaultVisible: true,
		sortable: true,
		resizable: column !== slack || columnWidths[column.key] === undefined,
		headerClassName: `px-0 pr-3 ${index === 0 ? "pl-5" : ""} ${column === slack ? "w-auto!" : ""}`,
		cellClassName: `p-0 pr-3 ${index === 0 ? "pl-5" : ""}`,
		render: (user) => (
			<div className="flex max-w-full min-w-0 items-center overflow-hidden">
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
		pinned: "end",
		cellClassName: "p-0 pr-5",
		render: renderActions,
	});

	return (
		<DataTable
			rows={rows}
			rowKey={(user) => user.id}
			columns={columns}
			visibleColumns={new Set(columns.map((column) => column.key))}
			columnWidths={columnWidths}
			getResizeHandler={getResizeHandler}
			spill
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
						<Badge variant="neutral" radius="sm" className="shrink-0">
							You
						</Badge>
					)
				}
				subtitle={shortId(user.id)}
				subtitleCopyText={user.id}
			/>
		);
	if (column === "status")
		return (
			<StatusPill
				variant="dot"
				tone={user.isActive ? "active" : "stopped"}
				label={user.isActive ? "Active" : "Inactive"}
			/>
		);
	return <Timestamp value={user.createdAt} />;
}
