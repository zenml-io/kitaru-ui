const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const zone = /(?:Z|[+-]\d\d:?\d\d)$/i;

const spaced = /^(\d{4}-\d\d-\d\d) (?=\d)/;

/** Reads an API timestamp, which is UTC even when it names no zone. A date with no time is UTC already. */
export function parseUtcDate(value: string) {
	// "2026-10-22 14:05:33" would otherwise read as local time
	const iso = value.replace(spaced, "$1T");
	return new Date(zone.test(iso) || !iso.includes("T") ? iso : `${iso}Z`);
}

const relative = new Intl.RelativeTimeFormat("en-US", { numeric: "always" });

function format(
	date: Date,
	timeZone: string,
	options: Intl.DateTimeFormatOptions
) {
	return new Intl.DateTimeFormat("en-US", {
		timeZone,
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
		...options,
	}).format(date);
}

function yearIn(date: Date, timeZone: string) {
	return new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric" }).format(
		date
	);
}

/**
 * A timestamp as a table cell shows it. Under a day old: "just now", "5 minutes
 * ago", "3 hours ago". Older or in the future: "Oct 22, 14:05", with the year
 * when it is not the current one ("Oct 22, 2025, 14:05"). A minute ahead of
 * `now` still reads "just now", so a server clock a little fast doesn't show a
 * fresh row as a date. Without `now` the year is always shown, for a render
 * that cannot know the current date (the server's).
 */
export function formatTimestamp(
	date: Date,
	{ now, timeZone }: { now: number | null; timeZone: string }
) {
	if (now !== null) {
		const age = now - date.getTime();
		if (age >= -MINUTE && age < MINUTE) return "just now";
		if (age >= MINUTE && age < HOUR)
			return relative.format(-Math.floor(age / MINUTE), "minute");
		if (age >= HOUR && age < DAY)
			return relative.format(-Math.floor(age / HOUR), "hour");
	}
	const sameYear =
		now !== null && yearIn(date, timeZone) === yearIn(new Date(now), timeZone);
	return format(date, timeZone, sameYear ? {} : { year: "numeric" });
}

/** The full timestamp a tooltip shows: "Oct 22, 2026, 14:05:33" */
export function formatFullTimestamp(date: Date, timeZone: string) {
	return format(date, timeZone, { year: "numeric", second: "2-digit" });
}
