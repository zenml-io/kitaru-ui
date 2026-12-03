import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

/** The attribute a page toggle sets on <html> to ask for reduced motion without the OS setting */
export const reducedMotionAttribute = "data-reduced-motion";

function subscribe(onChange: () => void) {
	const media = window.matchMedia(query);
	media.addEventListener("change", onChange);
	const attribute = new MutationObserver(onChange);
	attribute.observe(document.documentElement, {
		attributes: true,
		attributeFilter: [reducedMotionAttribute],
	});
	return () => {
		media.removeEventListener("change", onChange);
		attribute.disconnect();
	};
}

/**
 * Whether motion should be reduced right now: the OS setting or the page
 * toggle on `<html data-reduced-motion>`. For code that reads it once, at the
 * moment an animation starts.
 */
export function prefersReducedMotion(): boolean {
	return (
		window.matchMedia(query).matches ||
		document.documentElement.hasAttribute(reducedMotionAttribute)
	);
}

/**
 * The same preference as a hook that re-renders when either source changes,
 * mid-flight included. On the server it reports motion as allowed, so the
 * first client render matches the markup.
 */
export function useMotionPreference(): { reduced: boolean } {
	const reduced = useSyncExternalStore(
		subscribe,
		prefersReducedMotion,
		() => false
	);
	return { reduced };
}
