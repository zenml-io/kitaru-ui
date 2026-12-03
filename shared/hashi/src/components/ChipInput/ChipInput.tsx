import { useState } from "react";
import { XIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { inputFieldClassName } from "@zenml/hashi/primitives/input";

export interface ChipInputProps {
	values: string[];
	onChange: (values: string[]) => void;
	/** The field's accessible name */
	label: string;
	placeholder?: string;
	/** A chip's remove button name */
	removeLabel?: (value: string) => string;
	/** Trims and rewrites what was typed; return "" to drop it */
	normalize?: (typed: string) => string;
	id?: string;
	describedBy?: string;
	className?: string;
}

/**
 * A field that holds a list of short values as chips, such as allowed domains.
 * Enter, comma, space or leaving the field adds what was typed; Backspace in
 * an empty field removes the last chip. Duplicates are ignored.
 */
export function ChipInput({
	values,
	onChange,
	label,
	placeholder,
	removeLabel = (value) => `Remove ${value}`,
	normalize = (typed) => typed.trim(),
	id,
	describedBy,
	className,
}: ChipInputProps) {
	const [draft, setDraft] = useState("");
	const commit = () => {
		const value = normalize(draft);
		setDraft("");
		if (value && !values.includes(value)) onChange([...values, value]);
	};
	return (
		<div
			data-slot="chip-input"
			className={cn(
				inputFieldClassName,
				"focus-within:border-ring flex min-h-(--field-height) flex-wrap items-center gap-1 px-1.5 py-1 focus-within:ring-3 focus-within:ring-[color:var(--field-ring,color-mix(in_oklab,var(--ring)_50%,transparent))]",
				className
			)}
		>
			{values.map((value) => (
				<span
					key={value}
					className="flex h-6 items-center gap-1 rounded-sm bg-muted pr-1 pl-2 font-mono text-label text-foreground"
				>
					{value}
					<button
						type="button"
						aria-label={removeLabel(value)}
						onClick={() => onChange(values.filter((other) => other !== value))}
						className="relative flex size-3.5 cursor-pointer items-center justify-center rounded-sm text-tertiary-foreground after:absolute after:-inset-1 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
					>
						<XIcon aria-hidden className="size-3" />
					</button>
				</span>
			))}
			<input
				id={id}
				aria-label={label}
				aria-describedby={describedBy}
				value={draft}
				placeholder={placeholder}
				spellCheck={false}
				autoComplete="off"
				onChange={(event) => setDraft(event.target.value)}
				onBlur={commit}
				onPaste={(event) => {
					const text = event.clipboardData.getData("text");
					if (!/[\s,]/.test(text)) return;
					event.preventDefault();
					const added = text
						.split(/[\s,]+/)
						.map(normalize)
						.filter((value) => value && !values.includes(value));
					onChange([...values, ...new Set(added)]);
				}}
				onKeyDown={(event) => {
					if (event.key === "Enter" || event.key === "," || event.key === " ") {
						event.preventDefault();
						commit();
					} else if (
						event.key === "Backspace" &&
						draft === "" &&
						values.length
					) {
						onChange(values.slice(0, -1));
					}
				}}
				className="h-6 min-w-24 flex-1 bg-transparent px-1 text-(length:--field-text) outline-none placeholder:text-muted-foreground md:text-(length:--field-text-md)"
			/>
		</div>
	);
}
