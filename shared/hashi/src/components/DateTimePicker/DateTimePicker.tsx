"use client";

import * as React from "react";
import { CalendarIcon, Clock } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Calendar } from "@zenml/hashi/primitives/calendar";
import { Input, inputFieldClassName } from "@zenml/hashi/primitives/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@zenml/hashi/primitives/popover";

import { formatWallTime, isTime, parseWallTime, toWallTime } from "./wallTime";

const copy = {
	time: "Time",
};

export interface DateTimePickerProps {
	/** "YYYY-MM-DDTHH:mm" wall time, the datetime-local format, or "" when unset */
	value: string;
	onChange: (value: string) => void;
	/** Shown in the trigger while the value is empty */
	placeholder?: string;
	/** The time a first picked day takes, "00:00" unless set */
	defaultTime?: string;
	disabled?: boolean;
	id?: string;
	"aria-label"?: string;
	"aria-describedby"?: string;
	"aria-invalid"?: boolean;
	defaultOpen?: boolean;
	labels?: Partial<typeof copy>;
	className?: string;
	/** The trigger button, e.g. for a form library to focus it */
	ref?: React.Ref<HTMLButtonElement>;
}

/** A date and 24h time field (Paper R7.2): an input-like trigger opening a month calendar with a time row. */
export function DateTimePicker({
	value,
	onChange,
	placeholder,
	defaultTime = "00:00",
	disabled,
	id,
	"aria-label": ariaLabel,
	"aria-describedby": describedBy,
	"aria-invalid": invalid,
	defaultOpen,
	labels,
	className,
	ref,
}: DateTimePickerProps) {
	const t = { ...copy, ...labels };
	const parsed = parseWallTime(value);
	const time = parsed?.time ?? defaultTime;
	// The typed time, kept apart from the value until it reads as HH:mm
	const [draft, setDraft] = React.useState(time);
	// A new time from the value resets the draft
	const [draftTime, setDraftTime] = React.useState(time);
	if (draftTime !== time) {
		setDraftTime(time);
		setDraft(time);
	}

	const display = formatWallTime(value);

	return (
		<Popover defaultOpen={defaultOpen}>
			<PopoverTrigger
				ref={ref}
				id={id}
				disabled={disabled}
				aria-label={ariaLabel}
				aria-describedby={describedBy}
				aria-invalid={invalid || undefined}
				data-slot="date-time-picker"
				className={cn(
					inputFieldClassName,
					"text-body text-foreground data-[popup-open]:border-primary flex h-(--field-height-sm) cursor-pointer items-center gap-2 px-(--field-px) text-left",
					className
				)}
			>
				<CalendarIcon className="size-4 shrink-0 text-tertiary-foreground" />
				<span
					className={cn(
						"min-w-0 flex-1 truncate",
						!display && "text-muted-foreground"
					)}
				>
					{display || placeholder}
				</span>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				initialFocus={false}
				aria-label={ariaLabel}
				className="w-65 rounded-(--calendar-popup-radius) bg-card p-0"
			>
				<Calendar
					mode="single"
					autoFocus
					required
					selected={parsed?.date}
					defaultMonth={parsed?.date}
					onSelect={(date) =>
						onChange(toWallTime(date, isTime(draft) ? draft : time))
					}
					className="p-3"
				/>
				<div className="flex items-center gap-2 border-t border-divider px-3 py-2.5">
					<Clock className="size-4 shrink-0 text-tertiary-foreground" />
					<Input
						aria-label={t.time}
						maxLength={5}
						value={draft}
						aria-invalid={!isTime(draft) || undefined}
						onChange={(event) => {
							const next = event.target.value;
							setDraft(next);
							if (parsed && isTime(next))
								onChange(toWallTime(parsed.date, next));
						}}
						onBlur={() => {
							if (!isTime(draft)) setDraft(time);
						}}
						className="h-(--field-height-sm) flex-1 rounded-(--field-radius) bg-card font-mono text-(length:--calendar-day-text) leading-(--calendar-day-leading) tracking-[-0.02em] md:text-(length:--calendar-day-text) md:leading-(--calendar-day-leading)"
					/>
				</div>
			</PopoverContent>
		</Popover>
	);
}
