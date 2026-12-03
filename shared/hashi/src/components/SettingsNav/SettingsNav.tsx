"use client";

import { SearchIcon } from "lucide-react";
import {
	cloneElement,
	useState,
	type ReactElement,
	type ReactNode,
} from "react";

import { cn } from "@zenml/hashi/lib/utils";

import { GlideHighlight } from "../GlideHighlight/GlideHighlight";

export type SettingsNavItem = {
	label: string;
	current?: boolean;
	href?: string;
	/** The router's link, as an element to render the row as, like Base UI's `render`; it wins over `href`. */
	render?: ReactElement<Record<string, unknown>>;
	onSelect?(): void;
};

export type SettingsNavGroup = {
	heading: string;
	scope?: string;
	/** A full-width control under the heading, e.g. the group's scope with its switcher; it replaces `scope`. */
	scopeSlot?: ReactNode;
	items: SettingsNavItem[];
};

export type SettingsNavProps = {
	groups: SettingsNavGroup[];
	filterLabel?: string;
	emptyLabel?: string;
	"aria-label"?: string;
};

/** Settings navigation with scoped groups and a local, case-insensitive item filter. */
export function SettingsNav({
	groups,
	filterLabel = "Filter settings",
	emptyLabel = "No matching settings",
	"aria-label": ariaLabel = "Settings",
}: SettingsNavProps) {
	const [query, setQuery] = useState("");
	const q = query.trim().toLowerCase();
	const visibleGroups = groups
		.map((group) => ({
			...group,
			items: q
				? group.items.filter((item) => item.label.toLowerCase().includes(q))
				: group.items,
		}))
		.filter((group) => group.items.length > 0);

	return (
		<nav
			data-slot="settings-nav"
			aria-label={ariaLabel}
			className="flex flex-col gap-3 p-3"
		>
			<label
				data-settings-nav-filter=""
				className="flex h-8 items-center gap-2 rounded-lg border border-border bg-card px-2.5 focus-within:border-input"
			>
				<SearchIcon
					size={14}
					aria-hidden
					className="shrink-0 text-tertiary-foreground"
				/>
				<input
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder={filterLabel}
					aria-label={filterLabel}
					className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-tertiary-foreground"
				/>
			</label>
			{visibleGroups.length === 0 && (
				<p className="px-2 text-body text-tertiary-foreground">{emptyLabel}</p>
			)}
			<GlideHighlight
				className="flex flex-col gap-3"
				rowSelector="[data-settings-nav-item]"
				activeSelector="[aria-current=page]"
				highlightClassName="inset-x-0 data-resting:bg-primary-wash"
			>
				{visibleGroups.map((group) => (
					<div
						key={group.heading}
						data-settings-nav-group=""
						className="flex flex-col"
					>
						<div className="flex h-7 items-center gap-1.5 px-2 text-label text-tertiary-foreground">
							<span>{group.heading}</span>
							{!group.scopeSlot && group.scope && (
								<>
									<span aria-hidden className="text-faint-foreground">
										·
									</span>
									<span>{group.scope}</span>
								</>
							)}
						</div>
						{group.scopeSlot && <div className="pb-1">{group.scopeSlot}</div>}
						{group.items.map((item) => {
							const className = cn(
								"relative flex h-7 items-center rounded-sm px-2 text-left text-body transition-colors duration-(--motion-feedback) motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
								item.current
									? "font-medium text-primary-text"
									: "text-keycap hover:text-foreground"
							);
							const props = {
								"data-settings-nav-item": "",
								"aria-current": item.current ? ("page" as const) : undefined,
								onClick: item.onSelect,
								className,
							};
							if (item.render)
								return cloneElement(
									item.render,
									{ key: item.label, ...props },
									item.label
								);
							return item.href !== undefined ? (
								<a key={item.label} href={item.href} {...props}>
									{item.label}
								</a>
							) : (
								<button key={item.label} type="button" {...props}>
									{item.label}
								</button>
							);
						})}
					</div>
				))}
			</GlideHighlight>
		</nav>
	);
}
