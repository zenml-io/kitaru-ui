import type { LinkProps } from "@tanstack/react-router";

/**
 * One entry in the page header's trail. The trail follows ownership rather than the
 * URL, so a route emits several crumbs whenever it stands for owners its own
 * path does not carry — a session names the agent it belongs to.
 */
export type Crumb = {
	label: string;
	/** Defaults to the route match that emitted the crumb. */
	link?: LinkProps;
	/** A level of the hierarchy with no page of its own; renders as text. */
	disabled?: boolean;
	/** A record's name or id, drawn in mono as the prototype draws it. */
	mono?: boolean;
};

/** What a route loader returns to place itself in the trail. */
export type RouteCrumb = { crumb: Crumb | Crumb[] };
