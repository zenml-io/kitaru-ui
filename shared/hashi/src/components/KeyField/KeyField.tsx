import { useId, useState } from "react";
import { LockIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Input } from "@zenml/hashi/primitives/input";

export interface KeyFieldProps {
	label: string;
	/** At the label row's end, e.g. "Needs backend" */
	note?: string;
	/** Under the input: "Stored, and never shown again" */
	help?: string;
	/** A key is already stored, so the field shows Set · Replace until Replace is pressed */
	stored?: boolean;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	setLabel?: string;
	replaceLabel?: string;
	className?: string;
}

/**
 * A write-only key (Paper 05 B2, B3): pasted once, never read back. A stored key shows as "Set · Replace";
 * Replace opens an empty input for a new one.
 */
export function KeyField({
	label,
	note,
	help,
	stored,
	value,
	onChange,
	placeholder,
	setLabel = "Set",
	replaceLabel = "Replace",
	className,
}: KeyFieldProps) {
	const id = useId();
	const labelId = useId();
	const [replacing, setReplacing] = useState(false);
	const showInput = !stored || replacing;
	return (
		<div
			data-slot="key-field"
			className={cn("flex min-w-0 flex-col gap-1.5", className)}
		>
			<div className="flex items-center justify-between gap-2">
				<label
					id={labelId}
					htmlFor={showInput ? id : undefined}
					className="text-label font-medium text-secondary-foreground"
				>
					{label}
				</label>
				{note && (
					<span className="text-label text-faint-foreground">{note}</span>
				)}
			</div>
			{showInput ? (
				<Input
					id={id}
					type="password"
					autoComplete="off"
					value={value}
					placeholder={placeholder}
					autoFocus={replacing}
					onChange={(event) => onChange(event.target.value)}
					className="font-mono"
				/>
			) : (
				<div
					role="group"
					aria-labelledby={labelId}
					className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-border bg-secondary px-2.5"
				>
					<LockIcon
						aria-hidden
						className="size-3.5 shrink-0 text-muted-foreground-text"
					/>
					<span className="text-body text-foreground">{setLabel}</span>
					<span aria-hidden className="text-body text-faint-foreground">
						·
					</span>
					<button
						type="button"
						// "Replace ZenML Pro API key": two key fields on a page get two distinct buttons
						aria-label={`${replaceLabel} ${label}`}
						onClick={() => setReplacing(true)}
						className="cursor-pointer rounded-sm text-body font-medium text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						{replaceLabel}
					</button>
				</div>
			)}
			{help && showInput && (
				<p className="text-label text-tertiary-foreground">{help}</p>
			)}
		</div>
	);
}
