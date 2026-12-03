import { useEffect, useState } from "react";

import { elapsed as elapsedTiming } from "@zenml/hashi/lib/motion";

export type ElapsedTimeOptions = {
	/** When the run started: a Date, an ISO string or epoch milliseconds */
	start: Date | string | number;
	/** When the run stopped; the count then holds at that value and no timer runs */
	end?: Date | string | number;
	/** The clock, injectable so stories and tests can replay time; defaults to Date.now */
	now?: () => number;
};

function toMs(time: Date | string | number) {
	return typeof time === "number" ? time : new Date(time).getTime();
}

function wholeSecondsBetween(startMs: number, endMs: number) {
	return Math.max(0, Math.floor((endMs - startMs) / 1000));
}

/**
 * Whole seconds since `start`, never below zero. Each update reads the clock
 * instead of counting ticks, so a tab that was hidden catches up on its next
 * update.
 */
export function useElapsedTime({
	start,
	end,
	now = Date.now,
}: ElapsedTimeOptions): number {
	const startMs = toMs(start);
	const endMs = end === undefined ? undefined : toMs(end);
	const [elapsed, setElapsed] = useState(() =>
		wholeSecondsBetween(startMs, endMs ?? now())
	);
	// A new start, end or clock counts afresh. A clock passed inline is new on
	// every render, so a new clock alone only renders again when the count
	// actually differs; otherwise the retry would see yet another clock and loop.
	const [counted, setCounted] = useState({ startMs, endMs, now });
	const timesChanged =
		!Object.is(counted.startMs, startMs) || !Object.is(counted.endMs, endMs);
	if (timesChanged || counted.now !== now) {
		const next = wholeSecondsBetween(startMs, endMs ?? now());
		const countChanged = !Object.is(next, elapsed);
		if (timesChanged || countChanged) setCounted({ startMs, endMs, now });
		if (countChanged) setElapsed(next);
	}

	useEffect(() => {
		if (endMs !== undefined) return;
		const interval = setInterval(
			() => setElapsed(wholeSecondsBetween(startMs, now())),
			elapsedTiming.intervalMs
		);
		return () => clearInterval(interval);
	}, [startMs, endMs, now]);

	return elapsed;
}
