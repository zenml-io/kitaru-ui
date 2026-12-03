"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
	DayPicker,
	getDefaultClassNames,
	type DayButton,
} from "react-day-picker";

import { cn } from "../../lib/utils";
import { buttonVariants } from "../button/button";

/**
 * shadcn's calendar on react-day-picker, trimmed to one month: a caption
 * between ghost prev and next buttons, a two-letter weekday row from Monday,
 * and day cells that fill the width at --calendar-cell tall. Keyboard
 * navigation is react-day-picker's.
 */
function Calendar({
	className,
	classNames,
	showOutsideDays = true,
	weekStartsOn = 1,
	formatters,
	components,
	...props
}: React.ComponentProps<typeof DayPicker>) {
	const defaultClassNames = getDefaultClassNames();

	return (
		<DayPicker
			showOutsideDays={showOutsideDays}
			weekStartsOn={weekStartsOn}
			className={cn("group/calendar", className)}
			formatters={{
				// "Mo", "Tu": the board's weekday row
				formatWeekdayName: (date) =>
					date.toLocaleString("en-US", { weekday: "short" }).slice(0, 2),
				...formatters,
			}}
			classNames={{
				root: cn("w-full", defaultClassNames.root),
				months: cn("relative flex flex-col", defaultClassNames.months),
				month: cn("flex w-full flex-col gap-1", defaultClassNames.month),
				nav: cn(
					"absolute inset-x-0 top-0 flex h-(--control-height-sm) w-full items-center justify-between",
					defaultClassNames.nav
				),
				button_previous: cn(
					buttonVariants({ variant: "ghost", size: "icon-sm" }),
					"text-muted-foreground select-none aria-disabled:opacity-50",
					defaultClassNames.button_previous
				),
				button_next: cn(
					buttonVariants({ variant: "ghost", size: "icon-sm" }),
					"text-muted-foreground select-none aria-disabled:opacity-50",
					defaultClassNames.button_next
				),
				month_caption: cn(
					"flex h-(--control-height-sm) w-full items-center justify-center px-(--control-height-sm)",
					defaultClassNames.month_caption
				),
				caption_label: cn(
					"text-body text-foreground font-medium select-none",
					defaultClassNames.caption_label
				),
				month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
				weekdays: cn("flex", defaultClassNames.weekdays),
				weekday: cn(
					"text-label text-tertiary-foreground flex-1 leading-6 font-medium select-none",
					defaultClassNames.weekday
				),
				week: cn("mt-1 flex w-full", defaultClassNames.week),
				day: cn(
					"group/day relative h-(--calendar-cell) flex-1 p-0 text-center select-none",
					defaultClassNames.day
				),
				today: defaultClassNames.today,
				outside: defaultClassNames.outside,
				disabled: cn("opacity-50", defaultClassNames.disabled),
				hidden: cn("invisible", defaultClassNames.hidden),
				...classNames,
			}}
			components={{
				Root: ({ className, rootRef, ...props }) => (
					<div
						data-slot="calendar"
						ref={rootRef}
						className={className}
						{...props}
					/>
				),
				Chevron: ({ className, orientation, ...props }) =>
					orientation === "left" ? (
						<ChevronLeft className={cn("size-4", className)} {...props} />
					) : (
						<ChevronRight className={cn("size-4", className)} {...props} />
					),
				DayButton: CalendarDayButton,
				...components,
			}}
			{...props}
		/>
	);
}

function CalendarDayButton({
	className,
	day,
	modifiers,
	...props
}: React.ComponentProps<typeof DayButton>) {
	const ref = React.useRef<HTMLButtonElement>(null);
	React.useEffect(() => {
		if (modifiers.focused) ref.current?.focus();
	}, [modifiers.focused]);

	return (
		<button
			ref={ref}
			type="button"
			data-day={day.isoDate}
			data-selected={modifiers.selected || undefined}
			data-today={modifiers.today || undefined}
			data-outside={modifiers.outside || undefined}
			className={cn(
				"text-foreground flex size-full cursor-pointer items-center justify-center rounded-(--control-radius) text-(length:--calendar-day-text) leading-(--calendar-day-leading) outline-none",
				"hover:bg-accent focus-visible:ring-ring/50 focus-visible:ring-3 disabled:cursor-not-allowed",
				"data-[outside]:text-faint-foreground data-[today]:bg-muted",
				"data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:font-medium",
				className
			)}
			{...props}
		/>
	);
}

export { Calendar, CalendarDayButton };
