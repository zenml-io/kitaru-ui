import { ChevronDownIcon, XIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";

export interface FilterMenuOption {
	value: string;
	label: string;
}

export interface FilterMenuProps {
	/** The field: "Status", "Bot" */
	label: string;
	options: FilterMenuOption[];
	/** The chosen option's value; null shows the bare field */
	value: string | null;
	onChange: (value: string | null) => void;
	/** A filter that always holds a value (Owner) keeps its chevron instead of a remove button */
	required?: boolean;
	/** The remove button's accessible name, e.g. "Remove Status filter" */
	removeLabel?: string;
	className?: string;
}

const trigger =
	"text-body focus-visible:outline-ring flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-(--control-radius) px-2 transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:outline-offset-2";

/**
 * A list filter that picks one value from a menu (Paper 03 I1, I2). Unset, it is a bordered field name with a
 * chevron; set, it reads "Field Value" on the muted ground with a remove button, like `FilterChip`.
 */
export function FilterMenu({
	label,
	options,
	value,
	onChange,
	required,
	removeLabel = `Remove ${label} filter`,
	className,
}: FilterMenuProps) {
	const chosen = options.find((option) => option.value === value);
	const menu = (
		<DropdownMenuContent align="start" className="min-w-40">
			<DropdownMenuRadioGroup
				value={value ?? ""}
				onValueChange={(next) => onChange(String(next))}
			>
				{options.map((option) => (
					<DropdownMenuRadioItem
						key={option.value}
						value={option.value}
						closeOnClick
					>
						{option.label}
					</DropdownMenuRadioItem>
				))}
			</DropdownMenuRadioGroup>
		</DropdownMenuContent>
	);

	if (!chosen) {
		return (
			<DropdownMenu>
				<DropdownMenuTrigger
					data-slot="filter-menu"
					className={cn(
						trigger,
						"border-border text-foreground hover:bg-secondary data-[popup-open]:bg-secondary border",
						className
					)}
				>
					{label}
					<ChevronDownIcon
						aria-hidden
						className="size-3 text-muted-foreground-text"
					/>
				</DropdownMenuTrigger>
				{menu}
			</DropdownMenu>
		);
	}

	return (
		<span
			data-slot="filter-menu"
			className={cn(
				"bg-muted flex h-7 shrink-0 items-center rounded-(--control-radius)",
				className
			)}
		>
			<DropdownMenu>
				<DropdownMenuTrigger
					aria-label={`${label}: ${chosen.label}`}
					className={cn(trigger, required ? "pr-2" : "pr-1.5")}
				>
					<span className="text-muted-foreground-text">{label}</span>
					<span className="font-medium text-foreground">{chosen.label}</span>
					{required && (
						<ChevronDownIcon
							aria-hidden
							className="size-3 text-muted-foreground-text"
						/>
					)}
				</DropdownMenuTrigger>
				{menu}
			</DropdownMenu>
			{!required && (
				<button
					type="button"
					aria-label={removeLabel}
					onClick={() => onChange(null)}
					className="relative mr-2 flex size-3 cursor-pointer items-center justify-center rounded-sm text-muted-foreground-text after:absolute after:-inset-1.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
				>
					<XIcon aria-hidden className="size-3" />
				</button>
			)}
		</span>
	);
}
