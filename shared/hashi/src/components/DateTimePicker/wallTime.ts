/** "YYYY-MM-DDTHH:mm", the datetime-local format, read as wall time with no zone */
const wallTimePattern = /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)$/;

export const isTime = (time: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

/** The local date (at midnight) and "HH:mm" of a wall-time value, or null when it isn't one */
export function parseWallTime(
	value: string
): { date: Date; time: string } | null {
	const match = wallTimePattern.exec(value);
	if (!match) return null;
	const [, year, month, day, hours, minutes] = match;
	// setFullYear, as the Date constructor reads years 0 to 99 as 1900 to 1999
	const date = new Date(0);
	date.setFullYear(Number(year), Number(month) - 1, Number(day));
	date.setHours(0, 0, 0, 0);
	// Rejects days the month doesn't have, which Date would roll over
	if (date.getMonth() !== Number(month) - 1) return null;
	return { date, time: `${hours}:${minutes}` };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** A local date's day and an "HH:mm" time as a wall-time value */
export function toWallTime(date: Date, time: string): string {
	return `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${time}`;
}

const dayFormat = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
});

/** "Dec 31, 2026, 23:59", or "" when the value isn't a wall time */
export function formatWallTime(value: string): string {
	const parsed = parseWallTime(value);
	return parsed ? `${dayFormat.format(parsed.date)}, ${parsed.time}` : "";
}
