import { isMatch, Link, useMatches } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import type { PageHeaderCrumb } from "@zenml/hashi/components/PageHeader";
import type { Crumb } from "../domain/breadcrumb";

/**
 * The page header's trail, gathered from the crumbs each matched route's
 * loader returns. Empty while any match is still loading, so the header never
 * shows a trail half old and half new.
 */
export function usePageCrumbs(): PageHeaderCrumb[] {
	const matches = useMatches();

	if (matches.some((match) => match.status === "pending")) return [];

	const crumbs = matches
		// A type predicate, so the narrowing isMatch performs survives into
		// flatMap: without it the crumb reads as possibly-undefined and as the
		// union of every route's loader data.
		.filter(
			(
				match
			): match is typeof match & { loaderData: { crumb: Crumb | Crumb[] } } =>
				isMatch(match, "loaderData.crumb")
		)
		.flatMap((match) => {
			const emitted: Crumb | Crumb[] | undefined = match.loaderData?.crumb;
			if (!emitted) return [];

			return (Array.isArray(emitted) ? emitted : [emitted]).map(
				(crumb, index) => ({
					key: `${match.id}-${index}`,
					crumb,
					// Where a crumb without a link of its own points. Typed as one
					// LinkProps so it composes with crumb.link, and because an
					// index route's fullPath carries a trailing slash that `to`
					// does not accept on its own.
					fallbackLink: {
						to: match.fullPath.replace(/(.)\/$/, "$1") || "/",
						search: (prev: Record<string, unknown>) => prev,
					} as LinkProps,
				})
			);
		});

	// The header draws the last crumb as the page's title, never as a link.
	return crumbs.map(({ key, crumb, fallbackLink }) => ({
		key,
		label: crumb.label,
		mono: crumb.mono,
		render: crumb.disabled ? undefined : (
			<Link {...(crumb.link ?? fallbackLink)} />
		),
	}));
}
