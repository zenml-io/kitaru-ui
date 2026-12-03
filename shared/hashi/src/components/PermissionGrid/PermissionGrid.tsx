import { useState } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Badge } from "@zenml/hashi/primitives/badge";
import { Checkbox } from "@zenml/hashi/primitives/checkbox";

export interface PermissionGridRow {
	id: string;
	label: string;
	/** The action columns this resource has; the others stay empty. All of them when left out. */
	actions?: string[];
	/** More permissions this resource carries, such as "Promote". */
	extras?: { id: string; label: string }[];
}

export interface PermissionGridGroup {
	id: string;
	label: string;
	rows: PermissionGridRow[];
}

export interface PermissionGridProps {
	/** The action columns, in order. */
	actions: string[];
	groups: PermissionGridGroup[];
	/** Granted actions per row id, plus the ids of the row's granted `extras`. */
	value: Record<string, string[]>;
	onChange?: (value: Record<string, string[]>) => void;
	readOnly?: boolean;
	/** `compact` tightens rows and columns for a narrow drawer. */
	size?: "default" | "compact";
	/** Group ids that start collapsed. */
	defaultCollapsed?: string[];
	className?: string;
}

type GroupState = "all" | "some" | "none";

type VisibleItem =
	| { kind: "group"; group: PermissionGridGroup }
	| { kind: "row"; group: PermissionGridGroup; row: PermissionGridRow };

type GridSize = NonNullable<PermissionGridProps["size"]>;

const SIZES = {
	default: {
		row: "h-9",
		headLabel: "pl-5",
		groupLabel: "pl-5",
		rowLabel: "pr-5 pl-11",
		actionCell: "w-16 p-0 text-center",
		// The last column carries the card's right padding.
		lastActionCell: "w-21 pr-5 pl-0 text-center",
	},
	compact: {
		row: "h-8",
		headLabel: "pl-3",
		groupLabel: "pl-3",
		rowLabel: "pl-8.5",
		actionCell: "w-13 p-0 text-center",
		lastActionCell: "w-16 pr-3 pl-0 text-center",
	},
} satisfies Record<GridSize, Record<string, string>>;

/** The role permissions matrix: resources in collapsible groups against action columns. */
export function PermissionGrid({
	actions,
	groups,
	value,
	onChange,
	readOnly = false,
	size = "default",
	defaultCollapsed = [],
	className,
}: PermissionGridProps) {
	const sizing = SIZES[size];
	const [collapsed, setCollapsed] = useState(() => new Set(defaultCollapsed));

	const isGranted = (id: string, permission: string) =>
		value[id]?.includes(permission) ?? false;

	const hasAction = (row: PermissionGridRow, action: string) =>
		!row.actions || row.actions.includes(action);

	const groupState = (
		group: PermissionGridGroup,
		action: string
	): GroupState => {
		const rows = group.rows.filter((row) => hasAction(row, action));
		const granted = rows.filter((row) => isGranted(row.id, action));
		if (granted.length === 0) return "none";
		return granted.length === rows.length ? "all" : "some";
	};

	const setPermission = (
		next: Record<string, string[]>,
		id: string,
		permission: string,
		granted: boolean
	) => {
		const current = next[id] ?? [];
		const without = current.filter((item) => item !== permission);
		next[id] = granted ? [...without, permission] : without;
	};

	const toggleRow = (id: string, permission: string, granted: boolean) => {
		const next = { ...value };
		setPermission(next, id, permission, granted);
		onChange?.(next);
	};

	const toggleGroup = (
		group: PermissionGridGroup,
		action: string,
		granted: boolean
	) => {
		const next = { ...value };
		for (const row of group.rows)
			if (hasAction(row, action)) setPermission(next, row.id, action, granted);
		onChange?.(next);
	};

	const toggleCollapsed = (id: string) =>
		setCollapsed((current) => {
			const next = new Set(current);
			if (!next.delete(id)) next.add(id);
			return next;
		});

	const items: VisibleItem[] = groups.flatMap((group) => [
		{ kind: "group" as const, group },
		...(collapsed.has(group.id)
			? []
			: group.rows.map((row) => ({ kind: "row" as const, group, row }))),
	]);

	return (
		<div
			data-slot="permission-grid"
			data-size={size}
			className={cn(
				"bg-card border-border overflow-clip rounded-lg border",
				className
			)}
		>
			<table className="w-full table-fixed">
				<thead>
					<tr className="h-8 border-b border-border">
						<th
							scope="col"
							className={cn(
								"text-label text-tertiary-foreground text-left font-normal",
								sizing.headLabel
							)}
						>
							Resource
						</th>
						{actions.map((action, index) => (
							<th
								key={action}
								scope="col"
								className={cn(
									"text-label text-tertiary-foreground font-normal",
									index === actions.length - 1
										? sizing.lastActionCell
										: sizing.actionCell
								)}
							>
								{action}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{items.map((item, index) => {
						const border = index < items.length - 1 && "border-muted border-b";
						if (item.kind === "group") {
							const { group } = item;
							const open = !collapsed.has(group.id);
							return (
								<tr
									key={`group:${group.id}`}
									className={cn("bg-secondary", sizing.row, border)}
								>
									<th
										scope="row"
										className={cn("text-left font-normal", sizing.groupLabel)}
									>
										<div className="flex items-center">
											<button
												type="button"
												aria-label={group.label}
												aria-expanded={open}
												onClick={() => toggleCollapsed(group.id)}
												className="relative grid size-3.5 shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground before:absolute before:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
											>
												<ChevronDownIcon
													aria-hidden
													className={cn(
														"ease-settle size-3.5 transition-transform duration-(--motion-feedback) motion-reduce:transition-none",
														!open && "-rotate-90"
													)}
												/>
											</button>
											<span className="flex min-w-0 items-center gap-1.5 pl-2">
												<span className="truncate text-body font-medium text-foreground">
													{group.label}
												</span>
												{/* The list count badge, a step darker so it holds on the tinted group row */}
												<Badge
													variant="neutral"
													className="h-5 bg-border px-2 text-label font-normal tabular-nums"
												>
													{group.rows.length}
												</Badge>
											</span>
										</div>
									</th>
									{actions.map((action, actionIndex) => {
										const state = groupState(group, action);
										const applies = group.rows.some((row) =>
											hasAction(row, action)
										);
										return (
											<td
												key={action}
												className={
													actionIndex === actions.length - 1
														? sizing.lastActionCell
														: sizing.actionCell
												}
											>
												{!applies ? null : readOnly ? (
													<ReadOnlyMark state={state} />
												) : (
													<div className="flex justify-center">
														<Checkbox
															aria-label={`${action} all ${group.label}`}
															checked={state === "all"}
															indeterminate={state === "some"}
															onCheckedChange={(granted) =>
																toggleGroup(group, action, granted)
															}
														/>
													</div>
												)}
											</td>
										);
									})}
								</tr>
							);
						}
						const { row } = item;
						return (
							<tr key={`row:${row.id}`} className={cn(sizing.row, border)}>
								<th
									scope="row"
									className={cn("text-left font-normal", sizing.rowLabel)}
								>
									<div className="flex items-center gap-2">
										<span className="truncate text-body text-foreground">
											{row.label}
										</span>
										{row.extras?.map((extra) => {
											const extraGranted = isGranted(row.id, extra.id);
											return readOnly ? (
												extraGranted && (
													<span
														key={extra.id}
														className="flex shrink-0 items-center gap-1 text-label text-muted-foreground"
													>
														<CheckIcon aria-hidden className="size-3" />
														{extra.label}
													</span>
												)
											) : (
												<label
													key={extra.id}
													className="flex shrink-0 cursor-pointer items-center gap-1"
												>
													<Checkbox
														checked={extraGranted}
														onCheckedChange={(granted) =>
															toggleRow(row.id, extra.id, granted)
														}
													/>
													<span className="text-label text-muted-foreground">
														{extra.label}
														<span className="sr-only"> {row.label}</span>
													</span>
												</label>
											);
										})}
									</div>
								</th>
								{actions.map((action, actionIndex) => (
									<td
										key={action}
										className={
											actionIndex === actions.length - 1
												? sizing.lastActionCell
												: sizing.actionCell
										}
									>
										{!hasAction(row, action) ? null : readOnly ? (
											<ReadOnlyMark
												state={isGranted(row.id, action) ? "all" : "none"}
											/>
										) : (
											<div className="flex justify-center">
												<Checkbox
													aria-label={`${action} ${row.label}`}
													checked={isGranted(row.id, action)}
													onCheckedChange={(granted) =>
														toggleRow(row.id, action, granted)
													}
												/>
											</div>
										)}
									</td>
								))}
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}

/** What a read-only cell shows in place of a checkbox. */
function ReadOnlyMark({ state }: { state: GroupState }) {
	if (state === "none") return null;
	return (
		<div className="flex h-4 items-center justify-center text-foreground">
			{state === "all" ? (
				<CheckIcon aria-hidden className="size-3.5" />
			) : (
				<span aria-hidden className="block h-0.5 w-2 rounded-full bg-current" />
			)}
			<span className="sr-only">
				{state === "all" ? "Granted" : "Partly granted"}
			</span>
		</div>
	);
}
