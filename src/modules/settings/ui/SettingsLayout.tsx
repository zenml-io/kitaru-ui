import type { ReactNode } from "react";

type SettingsLayoutProps = {
	/** The settings nav, a column at the page's start. */
	nav: ReactNode;
	children: ReactNode;
};

/**
 * The settings pages under the page header: the nav column beside a scrolling
 * body with the prototype's gutter. Where the page is too narrow for both, the
 * nav sits above the body and the two scroll as one.
 */
export function SettingsLayout({ nav, children }: SettingsLayoutProps) {
	return (
		<div className="flex min-h-0 flex-1 @max-xl:flex-col @max-xl:overflow-y-auto">
			<div className="w-62 shrink-0 overflow-y-auto border-r border-border @max-xl:w-full @max-xl:overflow-visible @max-xl:border-r-0 @max-xl:border-b">
				{nav}
			</div>
			<div className="@container min-w-0 flex-1 overflow-y-auto @max-xl:overflow-visible">
				<div className="min-w-0 px-5 py-8 @3xl:px-8 @5xl:px-12">{children}</div>
			</div>
		</div>
	);
}
