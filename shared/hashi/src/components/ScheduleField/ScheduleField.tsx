import { useId } from "react";

import { cn } from "@zenml/hashi/lib/utils";
import { Input } from "@zenml/hashi/primitives/input";
import { SegmentedChoice } from "@zenml/hashi/primitives/segmented-choice";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@zenml/hashi/primitives/select";

export type ScheduleMode = "minutes" | "hours" | "daily" | "days" | "custom";

/** A schedule as edited; the caller turns it into the cron and time zone the API stores */
export interface ScheduleDraft {
	mode: ScheduleMode;
	/** Minutes or hours between runs */
	every: number;
	/** "06:00", for daily and days */
	time: string;
	/** Cron weekdays, 0 for Sunday */
	days: number[];
	/** The cron typed in custom mode */
	cron: string;
	timeZone: string;
}

const copy = {
	modes: {
		minutes: "Minutes",
		hours: "Hours",
		daily: "Daily",
		days: "Days",
		custom: "Custom",
	} satisfies Record<ScheduleMode, string>,
	minutes: "minutes",
	hours: "hours",
	every: "Every",
	time: "Time",
	timeZone: "Time zone",
	cron: "Cron",
	days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
	next: (when: string) => `Next: ${when}`,
	saves: "Saves as",
	inZone: (zone: string) => `in ${zone}`,
};

// Monday first, as the chips read; cron counts from Sunday
const weekdays = [1, 2, 3, 4, 5, 6, 0];

/** The largest count each repeating mode takes */
const everyMax = { minutes: 59, hours: 23 };

const isTime = (time: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

export interface ScheduleFieldProps {
	label: string;
	value: ScheduleDraft;
	onChange: (value: ScheduleDraft) => void;
	timeZones: { value: string; label: string }[];
	/** The next run, "Tue 06:00 UTC", once the schedule is valid */
	next?: string | null;
	/** The cron this saves as, once the schedule is valid */
	cron?: string | null;
	/** The zone label after the cron, "UTC" */
	zone?: string;
	error?: string | null;
	labels?: Partial<typeof copy>;
	className?: string;
}

/** An automation's schedule (Paper 05 B5): a cadence, its time and zone, the next run and the cron it saves as. */
export function ScheduleField({
	label,
	value,
	onChange,
	timeZones,
	next,
	cron,
	zone,
	error,
	labels,
	className,
}: ScheduleFieldProps) {
	const text = { ...copy, ...labels };
	const labelId = useId();
	const errorId = useId();
	const set = (change: Partial<ScheduleDraft>) =>
		onChange({ ...value, ...change });

	const zoneSelect = (
		<Select
			value={value.timeZone}
			onValueChange={(timeZone) =>
				timeZone && set({ timeZone: String(timeZone) })
			}
			items={timeZones}
		>
			<SelectTrigger
				aria-label={text.timeZone}
				className="w-40 shrink-0 rounded-lg px-2.5 text-body"
			>
				<SelectValue />
			</SelectTrigger>
			<SelectContent alignItemWithTrigger={false}>
				{timeZones.map((option) => (
					<SelectItem key={option.value} value={option.value}>
						{option.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
	const timeRow = (
		<div className="flex gap-2">
			<Input
				aria-label={text.time}
				value={value.time}
				inputMode="numeric"
				placeholder="06:00"
				aria-invalid={!isTime(value.time) || undefined}
				aria-describedby={error ? errorId : undefined}
				onChange={(event) => set({ time: event.target.value })}
				className="w-30 shrink-0 rounded-lg px-2.5 font-mono"
			/>
			{zoneSelect}
		</div>
	);
	const everyRow = (unit: string, max: number) => (
		<div className="flex items-center gap-2">
			<span className="text-body text-muted-foreground-text">{text.every}</span>
			<Input
				aria-label={`${text.every} (${unit})`}
				type="number"
				min={1}
				max={max}
				value={value.every}
				aria-invalid={Boolean(error) || undefined}
				aria-describedby={error ? errorId : undefined}
				onChange={(event) => set({ every: Number(event.target.value) })}
				className="w-30 shrink-0 rounded-lg px-2.5 font-mono"
			/>
			<span className="text-body text-muted-foreground-text">{unit}</span>
		</div>
	);

	return (
		<div
			role="group"
			aria-labelledby={labelId}
			data-slot="schedule-field"
			className={cn("flex min-w-0 flex-col gap-1.5", className)}
		>
			<p
				id={labelId}
				className="text-label font-medium text-secondary-foreground"
			>
				{label}
			</p>
			<SegmentedChoice
				aria-label={label}
				value={value.mode}
				// Minutes allow up to 59 and hours 23, so a count carried across stays in range
				onValueChange={(mode) =>
					set({
						mode,
						every:
							mode === "minutes" || mode === "hours"
								? Math.min(value.every, everyMax[mode])
								: value.every,
					})
				}
				options={(Object.keys(text.modes) as ScheduleMode[]).map((mode) => ({
					value: mode,
					label: text.modes[mode],
				}))}
				className="[--segmented-weight:500] [--segmented-width:100%] [&_[data-slot=segmented-choice-item]]:grow"
			/>
			{value.mode === "minutes" && everyRow(text.minutes, everyMax.minutes)}
			{value.mode === "hours" && everyRow(text.hours, everyMax.hours)}
			{value.mode === "days" && (
				<div className="flex flex-wrap gap-1">
					{weekdays.map((day, index) => {
						const on = value.days.includes(day);
						return (
							<button
								key={day}
								type="button"
								aria-pressed={on}
								aria-describedby={error ? errorId : undefined}
								onClick={() =>
									set({
										days: on
											? value.days.filter((other) => other !== day)
											: [...value.days, day],
									})
								}
								className={cn(
									"text-label focus-visible:outline-ring flex h-7 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm font-medium transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:outline-offset-2",
									on
										? "bg-primary text-primary-foreground"
										: "bg-muted text-muted-foreground-text hover:text-foreground"
								)}
							>
								{text.days[index]}
							</button>
						);
					})}
				</div>
			)}
			{(value.mode === "daily" || value.mode === "days") && timeRow}
			{value.mode === "custom" && (
				<div className="flex gap-2">
					<Input
						aria-label={text.cron}
						value={value.cron}
						placeholder="0 6 * * 1-5"
						spellCheck={false}
						aria-invalid={Boolean(error) || undefined}
						aria-describedby={error ? errorId : undefined}
						onChange={(event) => set({ cron: event.target.value })}
						className="min-w-0 grow rounded-lg px-2.5 font-mono"
					/>
					{zoneSelect}
				</div>
			)}
			{error ? (
				<p
					id={errorId}
					role="alert"
					className="text-label text-destructive-text"
				>
					{error}
				</p>
			) : (
				next && (
					<p className="font-mono text-label text-muted-foreground">
						{text.next(next)}
					</p>
				)
			)}
			{cron && !error && (
				<p className="flex flex-wrap items-center gap-1.5 text-label text-tertiary-foreground">
					{text.saves}
					<code className="font-mono text-muted-foreground-text">{cron}</code>
					{zone && text.inZone(zone)}
				</p>
			)}
		</div>
	);
}
