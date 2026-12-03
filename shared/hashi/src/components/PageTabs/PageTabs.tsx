import type { ReactElement, ReactNode } from "react";
import { Tabs, TabsList, TabsTrigger } from "@zenml/hashi/primitives/tabs";
import { cn } from "@zenml/hashi/lib/utils";

export type PageTab = {
	value: string;
	label: ReactNode;
	/** The link the tab renders as */
	render: ReactElement;
};

/**
 * The prototype's ZenML page tab row (`ZenPage` tabs): every section and detail
 * screen uses it, so their tabs line up. `trail` holds the screen's actions.
 */
export function PageTabs({
	label,
	value,
	tabs,
	trail,
	className,
}: {
	label: string;
	value: string;
	tabs: readonly PageTab[];
	trail?: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"border-border bg-card flex h-11 shrink-0 items-center gap-3 border-b px-5",
				className
			)}
		>
			<Tabs value={value} className="contents">
				<TabsList
					variant="line"
					aria-label={label}
					className="flex h-full min-w-0 flex-1 [scrollbar-width:none] items-end justify-start overflow-x-auto"
				>
					{tabs.map((tab) => (
						<TabsTrigger
							key={tab.value}
							value={tab.value}
							nativeButton={false}
							render={tab.render}
							className="flex-none shrink-0 font-normal data-[active]:font-semibold"
						>
							{tab.label}
						</TabsTrigger>
					))}
				</TabsList>
			</Tabs>
			{trail && (
				<div className="flex shrink-0 items-center gap-1.5">{trail}</div>
			)}
		</div>
	);
}
