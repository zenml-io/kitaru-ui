import { XIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

export interface FilterChipProps {
	label: string;
	value: string;
	onRemove?: () => void;
	/** Makes the field and value one button, e.g. to reopen the filter that set it */
	onEdit?: () => void;
	editLabel?: string;
	/** The remove button's accessible name; defaults to "Remove {label} filter" */
	removeLabel?: string;
	className?: string;
}

/** An applied list filter: the field, its value and a button that drops it. */
export function FilterChip({
	label,
	value,
	onRemove,
	onEdit,
	editLabel,
	removeLabel = `Remove ${label} filter`,
	className,
}: FilterChipProps) {
	const text = (
		<>
			<span className="shrink-0 text-muted-foreground">{label}</span>
			<span className="truncate font-medium text-foreground">{value}</span>
		</>
	);
	return (
		<span
			data-slot="filter-chip"
			className={cn(
				"bg-muted text-body flex h-7 shrink-0 items-center gap-1.5 rounded-sm px-2",
				className
			)}
		>
			{onEdit ? (
				<button
					type="button"
					aria-label={editLabel}
					onClick={onEdit}
					className="flex min-w-0 cursor-pointer items-center gap-1.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
				>
					{text}
				</button>
			) : (
				text
			)}
			<button
				type="button"
				aria-label={removeLabel}
				onClick={onRemove}
				className="relative flex size-3 shrink-0 cursor-pointer items-center justify-center rounded-sm text-tertiary-foreground after:absolute after:-inset-1.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
			>
				<XIcon aria-hidden className="size-3" />
			</button>
		</span>
	);
}
