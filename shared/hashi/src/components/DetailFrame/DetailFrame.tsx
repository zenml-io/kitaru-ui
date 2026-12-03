import type { ReactNode } from "react";
import { PageTabs } from "@zenml/hashi/components/PageTabs";

export type DetailTab<Tab extends string> = { value: Tab; label: string };

/**
 * What `LinkToTab` receives: the tab to link to, its label, and the class the
 * tab trigger merges onto the link. The host renders its router's link.
 */
export type DetailTabLinkProps<Tab extends string> = {
	tab: Tab;
	children: ReactNode;
	className?: string;
};

/**
 * The frame every detail screen shares, the prototype's `ZenPage` below its
 * header: the section tabs with the screen's actions at their end, then a body
 * that scrolls on its own. The host's shell renders the page header and crumbs.
 */
export function DetailFrame<Tab extends string>({
	label,
	activeTab,
	tabs,
	LinkToTab,
	actions,
	notice,
	children,
}: {
	/** The tab row's accessible name, such as "Run sections" */
	label: string;
	activeTab: Tab;
	tabs: readonly DetailTab<Tab>[];
	/** The host's link to a tab, so tabs navigate and open in new tabs */
	LinkToTab: (props: DetailTabLinkProps<Tab>) => ReactNode;
	/** The screen's buttons and action menu at the tab row's end */
	actions?: ReactNode;
	/** Shown above the body, such as `RefreshFailed` */
	notice?: ReactNode;
	children: ReactNode;
}) {
	return (
		<div className="@container flex min-h-0 min-w-0 flex-1 flex-col">
			<PageTabs
				label={label}
				value={activeTab}
				tabs={tabs.map((tab) => ({
					value: tab.value,
					label: tab.label,
					render: <LinkToTab tab={tab.value}>{tab.label}</LinkToTab>,
				}))}
				trail={actions}
			/>
			<div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-auto">
				{notice}
				{children}
			</div>
		</div>
	);
}
