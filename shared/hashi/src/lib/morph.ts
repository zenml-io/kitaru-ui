/**
 * One-shot shared-element morphs, the capture half. A control records its box
 * and background under an id just before the interface moves on; the element
 * that arrives for it (`useMorphIn` in `@zenml/hashi/components/SharedElement`)
 * grows out of that box once. Nothing tracks positions afterwards, so a
 * revisit, a reload or a reflow can never fly an element in from a screen that
 * is gone. This module has no dependencies, so a control that only captures
 * never loads a motion runtime. Ids belong to the app; Hashi only stores them.
 */
import { dur, morph } from "./motion";

/** Where a control was and how it looked when it was pressed. */
export type MorphSnapshot = {
	readonly rect: DOMRect;
	readonly background: string;
	/** `performance.now()` at capture */
	readonly at: number;
};

/**
 * How long an arrival that follows a morph holds back, in ms, so it lands
 * after the growing element instead of under it. The prototype's chat holds
 * the reply after an answer or a merge for one settle duration.
 */
export const morphHoldMs = Math.round(dur.settle * 1000);

const snapshots = new Map<string, MorphSnapshot>();

/** Records where the control is and how it looks, just before the story moves on. */
export function captureMorph(id: string, element: Element | null): void {
	if (!element) return;
	snapshots.set(id, {
		rect: element.getBoundingClientRect(),
		background: getComputedStyle(element).backgroundColor,
		at: performance.now(),
	});
}

/**
 * The snapshot captured under `id`, if it is still fresh. A press resolves
 * within `morph.freshMs`, so an older snapshot belongs to some other moment.
 * Snapshots expire rather than being consumed, so StrictMode's second effect
 * run still finds one.
 */
export function readMorph(
	id: string,
	now: number = performance.now()
): MorphSnapshot | undefined {
	const snapshot = snapshots.get(id);
	if (!snapshot || now - snapshot.at > morph.freshMs) return undefined;
	return snapshot;
}

/** Forgets every snapshot, for a reset that must not morph from the previous run. */
export function clearMorphs(): void {
	snapshots.clear();
}
