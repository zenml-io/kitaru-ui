import { KeyRound } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import {
	DataTable,
	type DataColumnDef,
} from "@zenml/hashi/components/DataTable";
import { TableIdentityCell } from "@zenml/hashi/components/TableIdentityCell";
import { useResizableColumns } from "@zenml/hashi/hooks/use-resizable-columns";
import { fitListColumns } from "@zenml/hashi/lib/fit-list-columns";
import { useElementWidth } from "@zenml/hashi/lib/layout-motion";
import { formatDate } from "@zenml/shared-kitaru/utils/time";
import { shortId } from "@zenml/shared-kitaru/utils/short-id";
import type { ApiKey } from "../domain/api-key";
import { apiKeyColumns, type ApiKeyColumnKey } from "./api-key-columns";

type ApiKeysTableProps = {
	apiKeys: ApiKey[];
	/** The Active column's switch. */
	renderActive: (apiKey: ApiKey) => ReactNode;
	/** The row's ⋯ menu. */
	renderActions: (apiKey: ApiKey) => ReactNode;
};

type Sort = { key: ApiKeyColumnKey; direction: "asc" | "desc" };

/** The width of the trailing ⋯ lane: a 28px button and the row's end inset. */
const ACTIONS_WIDTH = 48;

function compare(a: ApiKey, b: ApiKey, key: ApiKeyColumnKey) {
	if (key === "name") return a.name.localeCompare(b.name);
	if (key === "active") return Number(a.active) - Number(b.active);
	return (a.lastUsedAt?.getTime() ?? 0) - (b.lastUsedAt?.getTime() ?? 0);
}

export function ApiKeysTable({
	apiKeys,
	renderActive,
	renderActions,
}: ApiKeysTableProps) {
	const [ref, width] = useElementWidth<HTMLDivElement>();
	const { columnWidths, getResizeHandler } = useResizableColumns(apiKeyColumns);
	// The API's order until a column is picked.
	const [sort, setSort] = useState<Sort | null>(null);

	const rows = useMemo(() => {
		if (!sort) return apiKeys;
		const sign = sort.direction === "asc" ? 1 : -1;
		return [...apiKeys].sort((a, b) => sign * compare(a, b, sort.key));
	}, [apiKeys, sort]);

	const { shown, slack } = fitListColumns(apiKeyColumns, {
		hidden: new Set(),
		width,
		columnWidths,
		lanes: 40 + ACTIONS_WIDTH,
	});
	const columns: DataColumnDef<ApiKey>[] = shown.map((column, index) => ({
		...column,
		defaultVisible: true,
		sortable: true,
		resizable: index > 0 && column.key !== "active",
		headerClassName: `px-0 pr-3 text-label font-normal normal-case tracking-normal text-tertiary-foreground ${index === 0 ? "pl-5" : ""} ${column === slack ? "w-auto!" : ""} ${sort?.key === column.key ? "font-medium text-foreground" : ""}`,
		cellClassName: `p-0 pr-3 ${index === 0 ? "pl-5" : ""}`,
		render: (apiKey) => (
			<div
				className={`flex max-w-full min-w-0 items-center overflow-hidden ${index === 0 ? "text-cell-lead text-foreground" : "text-value"}`}
			>
				{column.key === "name" ? (
					<TableIdentityCell
						className="max-w-full min-w-0"
						media={
							<KeyRound
								aria-hidden
								className="size-4 text-tertiary-foreground"
							/>
						}
						title={
							<span className="truncate font-mono" title={apiKey.name}>
								{apiKey.name}
							</span>
						}
						subtitle={<span title={apiKey.id}>{shortId(apiKey.id)}</span>}
					/>
				) : column.key === "active" ? (
					renderActive(apiKey)
				) : apiKey.lastUsedAt ? (
					<span className="truncate text-label text-muted-foreground">
						{formatDate(apiKey.lastUsedAt)}
					</span>
				) : (
					<span className="truncate text-label text-tertiary-foreground">
						Never
					</span>
				)}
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
		render: (apiKey) => (
			<span className="flex justify-end">{renderActions(apiKey)}</span>
		),
	});

	return (
		<div ref={ref} className="[&_table]:min-w-0!">
			<DataTable
				rows={rows}
				rowKey={(apiKey) => apiKey.id}
				columns={columns}
				visibleColumns={new Set(columns.map((column) => column.key))}
				columnWidths={columnWidths}
				getResizeHandler={getResizeHandler}
				sort={{
					key: sort?.key ?? null,
					direction: sort?.direction ?? "asc",
					onSortChange: (next) =>
						setSort((current) => ({
							key: next as ApiKeyColumnKey,
							direction:
								current?.key === next && current.direction === "asc"
									? "desc"
									: "asc",
						})),
				}}
				headerRowClassName="bg-secondary [&>th]:h-8 [&>th]:after:bg-muted"
				rowClassName={() => "relative h-14 border-muted"}
				// The list shows its own empty state in place of the table.
				emptyState={{ title: "No API keys on this page.", description: "" }}
			/>
		</div>
	);
}
