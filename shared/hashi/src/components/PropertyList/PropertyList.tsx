import {
	createContext,
	useContext,
	type ComponentProps,
	type HTMLAttributes,
	type ReactNode,
} from "react";

import { CopyButton } from "@zenml/hashi/components/CopyButton";
import { cn } from "@zenml/hashi/lib/utils";

export type PropertyVariant =
	| "stacked"
	| "inline"
	| "panel"
	| "card"
	| "receipt"
	| "meta"
	| "profile";

const variants: Record<
	PropertyVariant,
	{ row: string; label: string; value: string }
> = {
	/** 9.4 run page field grid: label above the value */
	stacked: {
		row: "flex min-w-0 flex-col gap-1",
		label: "text-label text-tertiary-foreground",
		value:
			"flex min-h-5 min-w-0 items-center gap-1.5 text-value font-property-value text-foreground",
	},
	/** 9.A12 All details: label beside the value in a 120px column */
	inline: {
		row: "flex min-w-0 items-center gap-3",
		label: "w-30 shrink-0 text-label text-tertiary-foreground",
		value:
			"flex min-h-5 min-w-0 items-center gap-1.5 text-value font-property-value text-foreground",
	},
	/** 9.S4 Outputs panel: 112px label column, no gap before the value */
	panel: {
		row: "flex min-h-5 items-center",
		label: "w-28 shrink-0 text-label text-tertiary-foreground",
		value:
			"flex min-w-0 items-center gap-2 text-value font-property-value text-foreground",
	},
	/** Step drawer property cards: 36px rows with dividers, quieter label */
	card: {
		row: "flex min-h-9 items-center gap-3 border-b border-muted px-3.5 py-2 last:border-b-0",
		label: "w-28 shrink-0 text-label text-muted-foreground",
		value: "min-w-0 truncate text-value font-property-value text-foreground",
	},
	/** Receipt card: 44px rows with dividers; the value stretches so a trailing mark sits at the edge */
	receipt: {
		row: "flex min-h-11 w-full items-center gap-3 border-b border-divider px-4 py-3 text-left",
		label: "w-30 shrink-0 text-label text-tertiary-foreground",
		value: "flex-1 text-value font-property-value text-foreground",
	},
	/** Step input meta: 14px label and value, 96px label column */
	meta: {
		row: "flex gap-2 text-value",
		label: "w-24 shrink-0 text-tertiary-foreground",
		value: "min-w-0 truncate font-property-value text-foreground",
	},
	/** Bot hover card: 12px label and value, 80px label column, long values wrap */
	profile: {
		row: "flex gap-3",
		label: "w-20 shrink-0 text-label text-tertiary-foreground",
		value: "min-w-0 break-words text-label text-foreground",
	},
};

const ListContext = createContext<PropertyVariant | null>(null);

type PropertyListOwnProps = {
	variant?: PropertyVariant;
	className?: string;
	children: ReactNode;
};

/** A `<dl>` of properties. Rows inside render as dt/dd and inherit the list's variant. */
export function PropertyList({
	variant,
	className,
	children,
	...props
}: PropertyListOwnProps &
	Omit<ComponentProps<"dl">, keyof PropertyListOwnProps>) {
	return (
		<ListContext.Provider value={variant ?? "inline"}>
			<dl
				{...props}
				data-slot="property-list"
				data-variant={variant ?? "inline"}
				className={className}
			>
				{children}
			</dl>
		</ListContext.Provider>
	);
}

type Plain = string | number | boolean;

/** A value Property draws itself; anything else is drawn as given */
export type PropertyPlainValue = Plain | readonly Plain[] | null | undefined;

function isPlain(value: unknown): value is PropertyPlainValue {
	return (
		value == null ||
		["string", "number", "boolean"].includes(typeof value) ||
		(Array.isArray(value) &&
			value.every((item) =>
				["string", "number", "boolean"].includes(typeof item)
			))
	);
}

const yesNo = (value: boolean) => (value ? "Yes" : "No");

/**
 * Empty reads None, faint; a boolean is a dot and Yes, or No as faint as None; a list joins
 * with commas. A mono or copyable value stays on one line, cut off with the
 * whole value on hover, unless `wrap` shows it in full; `copy` adds a copy button on hover.
 */
function PlainValue({
	value,
	mono,
	copy,
	wrap,
}: {
	value: PropertyPlainValue;
	mono?: boolean;
	copy?: boolean;
	wrap?: boolean;
}) {
	if (value == null || value === "" || (Array.isArray(value) && !value.length))
		return <span className="text-faint-foreground">None</span>;
	if (typeof value === "boolean")
		return (
			<span
				className={cn(
					"flex items-center gap-1.5",
					!value && "text-faint-foreground"
				)}
			>
				<span
					aria-hidden
					className={cn(
						"size-1.5 shrink-0 rounded-full",
						value ? "bg-success" : "bg-faint-foreground"
					)}
				/>
				{yesNo(value)}
			</span>
		);
	const text = Array.isArray(value)
		? value
				.map((item) => (typeof item === "boolean" ? yesNo(item) : item))
				.join(", ")
		: String(value);
	if (!mono && !copy && !wrap) return text;
	const shown = (
		<span
			title={wrap ? undefined : text}
			className={cn(
				"min-w-0",
				wrap ? "break-words whitespace-pre-wrap" : "truncate",
				mono && "font-mono"
			)}
		>
			{text}
		</span>
	);
	if (!copy) return shown;
	// Its own flex row, so the text cuts off before the button in variants whose value cell isn't flex
	return (
		<span
			className={cn(
				"flex min-w-0 gap-1.5",
				wrap ? "items-start" : "items-center"
			)}
		>
			{shown}
			<CopyButton
				text={text}
				label="Copy"
				size="icon-xs"
				className="-my-1 shrink-0 opacity-0 transition-opacity group-hover/property:opacity-100 focus-visible:opacity-100 data-[popup-open]:opacity-100"
			/>
		</span>
	);
}

// The root is a div or a button, so the passthrough is typed on the shared HTMLElement
type PropertyOwnProps = {
	label: ReactNode;
	/** Text, numbers, booleans, lists of them and empty values are drawn by the row; anything else as given */
	value: ReactNode | PropertyPlainValue;
	/** A plain value in mono, for IDs, paths and values from code */
	mono?: boolean;
	/** A copy button on hover, for a plain value */
	copy?: boolean;
	/** A plain value shows in full across lines instead of cut off on one */
	wrap?: boolean;
	/** The label is a key from code or config: mono, with the whole key on hover */
	labelMono?: boolean;
	variant?: PropertyVariant;
	/** Classes for the label cell, for a surface that sets its own label color or width */
	labelClassName?: string;
	/** Drawn after the value, outside its column */
	trailing?: ReactNode;
	/** A button row is pressable as a whole, with the screen's own hover and focus classes */
	as?: "div" | "button";
	onClick?: () => void;
	className?: string;
	valueClassName?: string;
};

/** One label-and-value row. Inside a PropertyList it renders as dt/dd and takes the list's variant unless it sets its own. */
export function Property({
	label,
	value,
	mono,
	copy,
	wrap,
	labelMono,
	variant,
	labelClassName,
	trailing,
	as = "div",
	onClick,
	className,
	valueClassName,
	...props
}: PropertyOwnProps &
	Omit<HTMLAttributes<HTMLElement>, keyof PropertyOwnProps | "children">) {
	const inherited = useContext(ListContext);
	const resolved = variant ?? inherited ?? "inline";
	const look = variants[resolved];
	const Term = inherited ? "dt" : "span";
	const Value = inherited ? "dd" : "span";
	const Row = as;
	return (
		<Row
			{...props}
			data-slot="property"
			data-variant={resolved}
			{...(as === "button" ? { type: "button" as const, onClick } : {})}
			className={cn(
				"group/property",
				look.row,
				// A stacked row is a column, so its children must keep stretching to wrap
				wrap && resolved !== "stacked" && "items-start",
				className
			)}
		>
			<Term className={cn(look.label, labelClassName)}>
				{labelMono && typeof label === "string" ? (
					<span className="block truncate font-mono" title={label}>
						{label}
					</span>
				) : (
					label
				)}
			</Term>
			<Value className={cn(look.value, wrap && "items-start", valueClassName)}>
				{isPlain(value) ? (
					<PlainValue value={value} mono={mono} copy={copy} wrap={wrap} />
				) : (
					value
				)}
			</Value>
			{trailing}
		</Row>
	);
}
