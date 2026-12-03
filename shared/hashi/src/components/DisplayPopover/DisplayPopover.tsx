import { useId, useState } from "react";
import type { ComponentProps, ReactElement } from "react";
import { GripVerticalIcon, LockIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@zenml/hashi/primitives/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@zenml/hashi/primitives/select";
import { SegmentedChoice } from "@zenml/hashi/primitives/segmented-choice";
import { Switch } from "@zenml/hashi/primitives/switch";

export type DisplayDensity = "default" | "compact";

export interface DisplayColumn {
	id: string;
	label: string;
	visible: boolean;
	/** Always shown: draws a lock in place of the switch. */
	locked?: boolean;
}

export interface DisplayPopoverProps {
	trigger: ReactElement;
	groupOptions: { value: string; label: string }[];
	groupBy: string;
	onGroupByChange: (value: string) => void;
	density: DisplayDensity;
	onDensityChange: (value: DisplayDensity) => void;
	columns: DisplayColumn[];
	onColumnToggle: (id: string, visible: boolean) => void;
	onReset: () => void;
	onSaveView: () => void;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
	align?: ComponentProps<typeof PopoverContent>["align"];
}

const DENSITY_OPTIONS = [
	{ value: "default", label: "Default" },
	{ value: "compact", label: "Compact" },
] as const;

const footerButton =
	"text-body focus-visible:outline-primary cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2";

/** The Display popover: grouping, row density and which columns show. */
export function DisplayPopover({
	trigger,
	groupOptions,
	groupBy,
	onGroupByChange,
	density,
	onDensityChange,
	columns,
	onColumnToggle,
	onReset,
	onSaveView,
	open: openProp,
	defaultOpen = false,
	onOpenChange,
	align = "end",
}: DisplayPopoverProps) {
	const [openState, setOpenState] = useState(defaultOpen);
	const open = openProp ?? openState;
	const columnsId = useId();

	const changeOpen = (next: boolean) => {
		setOpenState(next);
		onOpenChange?.(next);
	};

	return (
		<Popover open={open} onOpenChange={changeOpen}>
			<PopoverTrigger render={trigger} />
			<PopoverContent
				aria-label="Display options"
				data-display-popover=""
				align={align}
				className="w-75 p-0 shadow-none"
			>
				<div className="flex items-center justify-between border-b border-muted px-3.5 py-3">
					<span className="text-body text-foreground">Group by</span>
					<Select
						value={groupBy}
						items={groupOptions}
						onValueChange={(value) => {
							if (value !== null) onGroupByChange(value);
						}}
					>
						<SelectTrigger
							size="sm"
							aria-label="Group by"
							className="text-body text-foreground data-[size=sm]:h-7"
						>
							<SelectValue />
						</SelectTrigger>
						<SelectContent aria-label="Group by">
							{groupOptions.map((option) => (
								<SelectItem key={option.value} value={option.value}>
									{option.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
				<div className="flex items-center justify-between border-b border-muted px-3.5 py-3">
					<span className="text-body text-foreground">Density</span>
					<SegmentedChoice
						size="sm"
						aria-label="Density"
						options={DENSITY_OPTIONS}
						value={density}
						onValueChange={onDensityChange}
					/>
				</div>
				<div className="px-1.5 py-2">
					<p
						id={columnsId}
						className="px-2 pt-1 pb-1.5 text-label text-tertiary-foreground"
					>
						Columns
					</p>
					<ul aria-labelledby={columnsId}>
						{columns.map((column) => (
							<li
								key={column.id}
								className="flex h-8 items-center gap-2 rounded-sm px-2"
							>
								{column.locked ? (
									<span aria-hidden className="size-3.5 shrink-0" />
								) : (
									<GripVerticalIcon
										aria-hidden
										className="size-3.5 shrink-0 text-faint-foreground"
									/>
								)}
								<span
									className={cn(
										"text-body min-w-0 flex-1 truncate",
										column.visible || column.locked
											? "text-foreground"
											: "text-muted-foreground"
									)}
								>
									{column.label}
								</span>
								{column.locked ? (
									<>
										<LockIcon
											aria-hidden
											className="size-3.5 shrink-0 text-tertiary-foreground"
										/>
										<span className="sr-only">Always shown</span>
									</>
								) : (
									<Switch
										size="sm"
										aria-label={`Show ${column.label}`}
										checked={column.visible}
										onCheckedChange={(checked) =>
											onColumnToggle(column.id, checked)
										}
										className="p-px *:data-[checked]:translate-x-3! data-[size=sm]:h-4 data-[size=sm]:w-7"
									/>
								)}
							</li>
						))}
					</ul>
				</div>
				<div className="flex items-center justify-between border-t border-muted px-3.5 py-2.5">
					<button
						type="button"
						className={cn(footerButton, "text-keycap")}
						onClick={onReset}
					>
						Reset
					</button>
					<button
						type="button"
						className={cn(footerButton, "text-primary font-medium")}
						onClick={() => {
							onSaveView();
							changeOpen(false);
						}}
					>
						Save view
					</button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
