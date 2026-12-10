export function formatDurationShort(ms: number): string {
	const s = ms / 1000;
	const roundedSeconds = Math.round(s * 10) / 10;
	if (roundedSeconds < 60) return `${roundedSeconds.toFixed(1)}s`;
	const totalSeconds = Math.round(s);
	const totalMinutes = Math.floor(totalSeconds / 60);
	if (totalMinutes < 60) {
		const secs = totalSeconds % 60;
		return secs > 0 ? `${totalMinutes}m ${secs}s` : `${totalMinutes}m`;
	}
	const hours = Math.floor(totalMinutes / 60);
	const mins = totalMinutes % 60;
	return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

/**
 * Whole seconds as "1h 2min 5s", dropping zero parts but always showing
 * something ("0s"). The format ZenML Pro and the Kaizen prototype use for
 * elapsed run time.
 */
export function secondsToTimeString(seconds: number): string {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const remainingSeconds = Math.floor(seconds % 60);

	const parts: string[] = [];
	if (hours > 0) parts.push(`${hours}h`);
	if (minutes > 0) parts.push(`${minutes}min`);
	if (parts.length === 0 || remainingSeconds > 0)
		parts.push(`${remainingSeconds}s`);
	return parts.join(" ");
}

/** "1 run", "3 runs"; pass `pluralNoun` for nouns that don't just take an "s" */
export function pluralize(
	count: number,
	noun: string,
	pluralNoun = `${noun}s`
): string {
	return `${count} ${count === 1 ? noun : pluralNoun}`;
}
