import { useState } from "react";

/**
 * True once `value` has differed from what it was at mount, and from then on.
 * Entrances key off it so they play when content changes in place (a fold the
 * user opens), never on a screen's first render, where they read as things
 * sliding in.
 */
export function useChanged(value: unknown): boolean {
	const [first] = useState(() => value);
	const [changed, setChanged] = useState(false);
	const differs = !Object.is(first, value);
	if (differs && !changed) setChanged(true);
	return changed || differs;
}
