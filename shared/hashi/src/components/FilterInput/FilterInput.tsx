import { Search } from "lucide-react";
import type { Ref } from "react";
import { Input } from "@zenml/hashi/primitives/input";

/** A text filter for a local list, such as a resource's keys: search icon, small input */
export function FilterInput({
	label,
	placeholder,
	value,
	onChange,
	className,
	inputRef,
}: {
	/** The input's accessible name */
	label: string;
	placeholder: string;
	value: string;
	onChange(value: string): void;
	/** The wrapper's classes, such as its width */
	className?: string;
	/** The input, such as for a form to focus */
	inputRef?: Ref<HTMLInputElement>;
}) {
	return (
		<div className={`relative ${className ?? ""}`}>
			<Search
				aria-hidden
				className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-tertiary-foreground"
			/>
			<Input
				ref={inputRef}
				aria-label={label}
				placeholder={placeholder}
				value={value}
				onChange={(event) => onChange(event.target.value)}
				autoComplete="off"
				spellCheck={false}
				className="h-8 pl-8"
			/>
		</div>
	);
}
