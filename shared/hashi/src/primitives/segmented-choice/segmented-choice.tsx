import * as React from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";

import { cn } from "../../lib/utils";

// A row of boxed segments where exactly one is selected and the SELECTED
// segment carries its own tone: "Problematic" reads destructive, "Acceptable"
// reads success, "This step" reads primary.
//
// That per-option tone is why this is a primitive rather than a ToggleGroup
// variant: a variant colours the whole group, and here the colour belongs to
// the option. Semantics are a radio group, not a toolbar — one value out of a
// fixed set, with arrow-key roving focus for free.
//
// Tone rules follow the token contract: the fill is the `-muted` 12% tint and
// the label is the `-text` companion. A base token never lands on text.
//
// `neutral` is the exception and it is deliberate. A tone says what the option
// MEANS, and some options mean nothing in particular: "Whole session" is not a
// verdict, and "Uncertain" means defer rather than half marks, so colouring it
// would make it read as a third point on a scale. Neutral is the selected
// state with no claim attached.

export type SegmentedChoiceTone =
	| "primary"
	| "success"
	| "destructive"
	| "warning"
	| "neutral";

export interface SegmentedChoiceOption<Value extends string = string> {
	value: Value;
	label: React.ReactNode;
	/**
	 * A second, smaller line under the label. The segment grows to two lines
	 * and the label takes medium weight in every state.
	 */
	description?: React.ReactNode;
	/** Tone of THIS option when selected. Defaults to primary. */
	tone?: SegmentedChoiceTone;
	disabled?: boolean;
}

// Full class strings, never interpolation: Tailwind only emits what it can
// read literally in source.
const TONE_CHECKED: Record<SegmentedChoiceTone, string> = {
	primary:
		"data-[checked]:border-transparent data-[checked]:bg-(--segmented-selected-bg) data-[checked]:text-(--segmented-selected-foreground)",
	success:
		"data-[checked]:border-transparent data-[checked]:bg-success-muted data-[checked]:text-success-text",
	destructive:
		"data-[checked]:border-transparent data-[checked]:bg-destructive-muted data-[checked]:text-destructive-text",
	warning:
		"data-[checked]:border-transparent data-[checked]:bg-warning-muted data-[checked]:text-warning-text",
	neutral:
		"data-[checked]:border-transparent data-[checked]:bg-accent data-[checked]:text-foreground",
};

const SIZE_CLASS = {
	sm: "px-2.5 py-1 text-xs",
	default: "px-3 py-(--segmented-item-py) text-sm",
} as const;

interface SegmentedChoiceOwnProps<Value extends string = string> {
	options: readonly SegmentedChoiceOption<Value>[];
	value: Value | null;
	onValueChange: (value: Value) => void;
	/**
	 * Mono-caps kicker above the row. Doubles as the group's accessible name,
	 * so pass either this or `aria-label`.
	 */
	label?: React.ReactNode;
	/** Explanatory line under the row. */
	helper?: React.ReactNode;
	size?: keyof typeof SIZE_CLASS;
	/** Identifies the field when a form is submitted. */
	name?: string;
	disabled?: boolean;
	className?: string;
	"aria-label"?: string;
}

export type SegmentedChoiceProps<Value extends string = string> =
	SegmentedChoiceOwnProps<Value> &
		Omit<
			React.ComponentProps<"div">,
			keyof SegmentedChoiceOwnProps<Value> | "children"
		>;

export function SegmentedChoice<Value extends string = string>({
	options,
	value,
	onValueChange,
	label,
	helper,
	size = "default",
	name,
	disabled,
	className,
	"aria-label": ariaLabel,
	...props
}: SegmentedChoiceProps<Value>) {
	const labelId = React.useId();

	return (
		<div
			{...props}
			data-slot="segmented-choice"
			className={cn("flex flex-col gap-1.5", className)}
		>
			{label && (
				<span
					id={labelId}
					className="font-mono text-2xs font-medium tracking-wider text-muted-foreground-text uppercase"
				>
					{label}
				</span>
			)}
			<RadioGroup
				name={name}
				disabled={disabled}
				value={value}
				onValueChange={(next) => onValueChange(next as Value)}
				aria-label={label ? undefined : ariaLabel}
				aria-labelledby={label ? labelId : undefined}
				data-slot="segmented-choice-group"
				className="flex w-(--segmented-width) flex-wrap items-center gap-(--segmented-gap) rounded-(--segmented-radius) bg-(--segmented-bg) p-(--segmented-padding)"
			>
				{options.map((option) => (
					<Radio.Root
						key={option.value}
						data-slot="segmented-choice-item"
						value={option.value}
						disabled={option.disabled}
						className={cn(
							"group/segment border-border cursor-pointer rounded-(--segmented-item-radius) border-(length:--segmented-item-border) bg-(--segmented-item-bg) font-(weight:--segmented-weight) whitespace-nowrap text-(--segmented-foreground) data-[checked]:font-medium",
							"transition-[color,background-color,border-color] outline-none",
							"focus-visible:ring-ring/50 focus-visible:ring-3",
							"data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
							// Hover only applies while unselected, so it can never paint
							// over the tone fill. It is `secondary` rather than `accent`
							// because the neutral tone's SELECTED fill is accent: if
							// hover used the same value, a hovered unselected segment
							// and the selected one would be the same colour.
							"data-[unchecked]:hover:text-foreground data-[unchecked]:hover:bg-(--segmented-hover-bg)",
							SIZE_CLASS[size],
							option.description && "py-1.5",
							TONE_CHECKED[option.tone ?? "primary"]
						)}
					>
						{option.description ? (
							<span className="flex flex-col text-left">
								<span className="font-medium">{option.label}</span>
								{/* Idle it is muted; on the selected segment it takes the
								    selected foreground, which a theme may fade. */}
								<span
									data-slot="segmented-choice-description"
									className="text-xs font-normal text-muted-foreground-text group-data-[checked]/segment:text-inherit group-data-[checked]/segment:opacity-(--segmented-description-selected-opacity)"
								>
									{option.description}
								</span>
							</span>
						) : (
							option.label
						)}
					</Radio.Root>
				))}
			</RadioGroup>
			{helper && <p className="text-xs text-muted-foreground-text">{helper}</p>}
		</div>
	);
}
