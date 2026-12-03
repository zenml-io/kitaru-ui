"use client";

import { TableToolbar } from "@zenml/hashi/components/TableToolbar";
import { Skeleton } from "@zenml/hashi/primitives/skeleton";
import { ListColumnsButton } from "@zenml/hashi/components/ListColumnVisibility";

/** Container widths the list tables reveal columns at, as static container-query classes */
const revealClass = {
	0: "flex",
	448: "hidden @md:flex",
	640: "hidden @min-[40rem]:flex",
	672: "hidden @2xl:flex",
	768: "hidden @3xl:flex",
	896: "hidden @4xl:flex",
	1024: "hidden @5xl:flex",
	1152: "hidden @6xl:flex",
} as const;

/** A list's column as its `*-columns.ts` defines it; `defaultWidth: 0` takes the rest of the row */
export type ListLoadingColumn = {
	label: string;
	defaultWidth: number;
	reveal?: keyof typeof revealClass;
};

/**
 * A list table while its first page loads: the toolbar, the column headers and
 * placeholder rows, so the page keeps its shape when the rows arrive. Without
 * `columns` it falls back to plain bars.
 */
export function ListLoading({
	label,
	view,
	columns,
	spill = false,
}: {
	label: string;
	/** The toolbar's view name, e.g. "All runs" */
	view?: string;
	columns?: readonly ListLoadingColumn[];
	/** As DataTable's `spill`: every column stays and the rows scroll sideways
	 * past the container, with the slack column kept at least 160px */
	spill?: boolean;
}) {
	if (!view || !columns?.length)
		return (
			<div role="status" aria-label={label} className="space-y-4 p-5">
				{Array.from({ length: 6 }, (_, index) => (
					<Skeleton key={index} className="h-10 w-full" />
				))}
			</div>
		);
	// As the tables do: the column without a width takes the slack, else the first
	const slack =
		columns.find((column) => column.defaultWidth === 0) ?? columns[0];
	const cell = (column: ListLoadingColumn) => ({
		style: column === slack ? undefined : { width: column.defaultWidth },
		className: `${spill ? "flex" : revealClass[column.reveal ?? 0]} shrink-0 items-center pr-3 ${column === slack ? (spill ? "min-w-40 flex-1" : "min-w-0 flex-1") : ""}`,
	});
	return (
		<div className="@container min-w-0 overflow-hidden">
			<TableToolbar
				view={view}
				renderControl={(control, element) => {
					if (control === "filter") return null;
					if (control === "display") return <ListColumnsButton disabled />;
					return element;
				}}
			/>
			<div
				role="status"
				aria-label={label}
				className={spill ? "overflow-x-auto" : undefined}
			>
				<div
					className={`flex h-8 items-center border-b border-border bg-secondary px-5 ${spill ? "w-max min-w-full" : ""}`}
				>
					{columns.map((column) => {
						const { style, className } = cell(column);
						return (
							<span
								key={column.label}
								style={style}
								className={`${className} truncate text-label text-tertiary-foreground`}
							>
								{column.label}
							</span>
						);
					})}
				</div>
				{Array.from({ length: 8 }, (_, index) => (
					<div
						key={index}
						className={`flex h-11 items-center border-b border-muted px-5 ${spill ? "w-max min-w-full" : ""}`}
					>
						{columns.map((column) => {
							const { style, className } = cell(column);
							return (
								<span key={column.label} style={style} className={className}>
									<Skeleton
										className="h-2.5 max-w-full"
										style={{
											width:
												column === slack
													? 160
													: Math.round(column.defaultWidth * 0.6),
										}}
									/>
								</span>
							);
						})}
					</div>
				))}
			</div>
		</div>
	);
}
