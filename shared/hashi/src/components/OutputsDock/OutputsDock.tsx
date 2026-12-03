import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@zenml/hashi/primitives/tabs";
import { MotionCrossfade } from "../MotionCrossfade/MotionCrossfade";
import { PanelHeader } from "../PanelHeader/PanelHeader";

export type OutputsDockTab = { value: string; label: string };

export type OutputsDockViewer = {
	/** Identity of the open output; a new key swaps the body */
	key: string;
	title: ReactNode;
	onBack: () => void;
	/** Controls beside the title, e.g. a stepper through screenshots */
	actions?: ReactNode;
};

export type OutputsDockLabels = {
	panel: string;
	tabs: string;
	close: string;
	back: string;
};

const defaultLabels: OutputsDockLabels = {
	panel: "Outputs",
	tabs: "Outputs",
	close: "Close outputs",
	back: "Back to outputs",
};

export interface OutputsDockProps {
	tabs: OutputsDockTab[];
	tab: string;
	onTabChange: (tab: string) => void;
	/** An output opened from the list: the header turns into back + title and the body shows it */
	viewer?: OutputsDockViewer | null;
	onClose: () => void;
	/** The sandbox bar under the body */
	footer?: ReactNode;
	/** The open tab's list, or the open output's view. Each brings its own padding. */
	children: ReactNode;
	labels?: Partial<OutputsDockLabels>;
	className?: string;
}

/**
 * The outputs panel docked beside a chat (Paper 07 B1–B4, C1–C8). Tabs head the list; opening an output swaps the
 * header for a back chevron and its title and fades the body in place, with no slide.
 */
export function OutputsDock({
	tabs,
	tab,
	onTabChange,
	viewer,
	onClose,
	footer,
	children,
	labels: labelOverrides,
	className,
}: OutputsDockProps) {
	const labels = { ...defaultLabels, ...labelOverrides };
	const header = useRef<HTMLDivElement>(null);
	const viewerKey = viewer?.key;

	// Opening an output moves focus to its back button, so the keyboard lands where the view changed
	useEffect(() => {
		if (!viewerKey) return;
		header.current
			?.querySelector<HTMLButtonElement>(`button[aria-label="${labels.back}"]`)
			?.focus();
	}, [viewerKey, labels.back]);

	return (
		<section
			aria-label={labels.panel}
			data-slot="outputs-dock"
			className={cn(
				// Fills its slot and never takes its width from a long diff line
				"bg-card flex h-full min-h-0 w-full min-w-0 flex-col",
				className
			)}
		>
			<Tabs
				value={tab}
				onValueChange={(value) => onTabChange(String(value))}
				className="flex min-h-0 min-w-0 grow flex-col gap-0"
			>
				<div ref={header}>
					{viewer ? (
						<PanelHeader
							variant="details"
							title={viewer.title}
							actions={viewer.actions}
							onBack={viewer.onBack}
							backLabel={labels.back}
							onClose={onClose}
							closeLabel={labels.close}
						/>
					) : (
						<PanelHeader
							variant="tabs"
							tabs={
								<TabsList
									variant="line"
									tone="foreground"
									aria-label={labels.tabs}
								>
									{tabs.map((item) => (
										<TabsTrigger key={item.value} value={item.value}>
											{item.label}
										</TabsTrigger>
									))}
								</TabsList>
							}
							onClose={onClose}
							closeLabel={labels.close}
						/>
					)}
				</div>
				<MotionCrossfade
					variant="fade"
					swapKey={viewer ? `viewer:${viewer.key}` : `tab:${tab}`}
					className="min-h-0 grow overflow-y-auto"
				>
					{viewer ? (
						children
					) : (
						<TabsContent value={tab}>{children}</TabsContent>
					)}
				</MotionCrossfade>
			</Tabs>
			{footer && <div className="shrink-0">{footer}</div>}
		</section>
	);
}
