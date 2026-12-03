import { useState } from "react";
import type { ComponentProps, ReactElement } from "react";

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

export interface FilterOption {
	value: string;
	label: string;
}

export interface FilterField {
	id: string;
	label: string;
	options: FilterOption[];
	value?: string;
	/** Shown while nothing is chosen, and as the option that clears the field. */
	placeholder?: string;
}

export interface FilterPopoverProps {
	fields: FilterField[];
	/** Receives the chosen option value per field id; unset fields are left out. */
	onApply: (values: Record<string, string>) => void;
	onClear: () => void;
	trigger: ReactElement;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
	align?: ComponentProps<typeof PopoverContent>["align"];
}

function pickedValues(fields: FilterField[]) {
	const values: Record<string, string> = {};
	for (const field of fields)
		if (field.value !== undefined) values[field.id] = field.value;
	return values;
}

const footerButton =
	"text-body focus-visible:outline-primary cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2";

/** The Filter popover: one select per field, applied together. */
export function FilterPopover({
	fields,
	onApply,
	onClear,
	trigger,
	open: openProp,
	defaultOpen = false,
	onOpenChange,
	align = "start",
}: FilterPopoverProps) {
	const [openState, setOpenState] = useState(defaultOpen);
	const [draft, setDraft] = useState(() => pickedValues(fields));
	const open = openProp ?? openState;

	// A popover reopened after an unapplied edit, or after the applied filters
	// changed while it was closed, starts from what is applied. Watching the
	// resolved state also catches opening through the `open` prop.
	const [wasOpen, setWasOpen] = useState(open);
	if (open !== wasOpen) {
		setWasOpen(open);
		if (open) setDraft(pickedValues(fields));
	}

	const changeOpen = (next: boolean) => {
		setOpenState(next);
		onOpenChange?.(next);
	};

	return (
		<Popover open={open} onOpenChange={changeOpen}>
			<PopoverTrigger render={trigger} />
			<PopoverContent
				aria-label="Filters"
				data-filter-popover=""
				align={align}
				className="w-85 p-0 shadow-none"
			>
				<div className="flex flex-col gap-1 px-3.5 py-2.5">
					{fields.map((field) => {
						const placeholder = field.placeholder ?? "Any";
						return (
							<div key={field.id} className="flex h-9 items-center gap-3">
								<span className="w-28 shrink-0 text-body text-foreground">
									{field.label}
								</span>
								<Select
									value={draft[field.id] ?? null}
									items={[
										{ value: null, label: placeholder },
										...field.options,
									]}
									onValueChange={(value) =>
										setDraft((current) => {
											const next = { ...current };
											if (value === null) delete next[field.id];
											else next[field.id] = value;
											return next;
										})
									}
								>
									<SelectTrigger
										size="sm"
										aria-label={field.label}
										className="min-w-0 flex-1 text-body data-[size=sm]:h-7"
									>
										<SelectValue placeholder={placeholder} />
									</SelectTrigger>
									<SelectContent aria-label={field.label}>
										<SelectItem value={null}>{placeholder}</SelectItem>
										{field.options.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						);
					})}
				</div>
				<div className="flex items-center justify-between border-t border-muted px-3.5 py-2.5">
					<button
						type="button"
						className={cn(footerButton, "text-keycap")}
						onClick={() => {
							setDraft({});
							onClear();
						}}
					>
						Clear
					</button>
					<button
						type="button"
						className={cn(footerButton, "text-primary font-medium")}
						onClick={() => {
							onApply(draft);
							changeOpen(false);
						}}
					>
						Apply
					</button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
