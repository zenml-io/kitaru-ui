"use client";
import { type ReactNode, useSyncExternalStore } from "react";

import { pressRowLink } from "@zenml/hashi/components/DataTable";
import { MissingValue } from "@zenml/hashi/components/MissingValue";
import {
	formatFullTimestamp,
	formatTimestamp,
	parseUtcDate,
} from "@zenml/hashi/lib/timestamp";
import { cn } from "@zenml/hashi/lib/utils";
import { Badge } from "@zenml/hashi/primitives/badge";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";

interface TimestampProps {
	/** A string is read as UTC unless it names its own zone, as the APIs send
	 * it. Without a value the cell shows a faint dash. */
	value: Date | string | null | undefined;
	/** A missing value reads "Never": for a date that has not happened yet
	 * (last login, last rotated, an expiry that is not set). */
	never?: boolean;
	/** A pill after the date, for the moment it matters: an expiry that has
	 * passed or is close, a key that is overdue for rotation. */
	pill?: { label: string; tone: "warning" | "destructive" };
	/** Secondary note shown under the full time in the tooltip. */
	note?: ReactNode;
	/** Merged with the defaults: muted, truncated, tabular figures. */
	className?: string;
}

// One clock for every Timestamp on the page: a single interval, running only
// while at least one is mounted, keeps "5 minutes ago" current.
const TICK = 30_000;
const listeners = new Set<() => void>();
let clock = 0;
let interval: ReturnType<typeof setInterval> | undefined;

function subscribeToClock(listener: () => void) {
	listeners.add(listener);
	if (!interval)
		interval = setInterval(() => {
			clock = Date.now();
			for (const notify of listeners) notify();
		}, TICK);
	return () => {
		listeners.delete(listener);
		if (listeners.size === 0) {
			clearInterval(interval);
			interval = undefined;
		}
	};
}

function readClock() {
	// Cached so React reads the same value twice in one render
	if (Date.now() - clock >= TICK) clock = Date.now();
	return clock;
}

const subscribeToTimeZone = () => () => {};
const readTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const unknown = () => null;

/** The clock every Timestamp reads: null on the server and the first client
 * render, then the time, refreshed on each tick. A label shown beside a
 * Timestamp reads it so the two never disagree. */
function useTimestampNow() {
	return useSyncExternalStore(subscribeToClock, readClock, unknown);
}

/**
 * A table's timestamp: relative under a day ("5 minutes ago"), then
 * "Oct 22, 14:05", with the year when it differs. Hovering or focusing it
 * shows the full local time ("Oct 22, 2026, 14:05:33"). The server and the
 * first client render show the date in UTC with its year, so hydration
 * matches; the local, relative text follows straight after.
 */
function Timestamp({ pill, ...props }: TimestampProps) {
	if (!pill || !props.value) return <TimestampValue {...props} />;
	return (
		<span className="flex min-w-0 flex-wrap items-center gap-1.5">
			<TimestampValue {...props} />
			<Badge emphasis="light" variant={pill.tone}>
				{pill.label}
			</Badge>
		</span>
	);
}

function TimestampValue({
	value,
	never,
	note,
	className,
}: Omit<TimestampProps, "pill">) {
	const timeZone = useSyncExternalStore(
		subscribeToTimeZone,
		readTimeZone,
		unknown
	);
	const now = useTimestampNow();
	if (!value)
		return never ? (
			<span className="text-muted-foreground">Never</span>
		) : (
			<MissingValue />
		);
	const date = typeof value === "string" ? parseUtcDate(value) : value;
	if (Number.isNaN(date.getTime())) return <MissingValue />;

	const dateTime = date.toISOString();
	// Sits above a row's link overlay so the date can be hovered, and hands a
	// press on to that link so the row still opens
	const classes = cn(
		"pointer-events-auto relative z-10 inline-block max-w-full truncate align-top text-muted-foreground tabular-nums",
		className
	);
	if (!timeZone || now === null)
		return (
			<time dateTime={dateTime} className={classes} onClick={pressRowLink}>
				{formatTimestamp(date, { now: null, timeZone: "UTC" })}
			</time>
		);
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<time
						tabIndex={0}
						dateTime={dateTime}
						className={classes}
						onClick={pressRowLink}
					/>
				}
			>
				{formatTimestamp(date, { now, timeZone })}
			</TooltipTrigger>
			<TooltipContent
				className={note != null ? "flex-col items-start gap-0.5" : undefined}
				note={note}
			>
				{formatFullTimestamp(date, timeZone)}
			</TooltipContent>
		</Tooltip>
	);
}

export { Timestamp, useTimestampNow };
export type { TimestampProps };
