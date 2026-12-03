import { useState, type ReactNode } from "react";
import { useElementWidth } from "@zenml/hashi/lib/layout-motion";
import {
	PushLayout,
	PushLayoutContent,
	PushLayoutSlot,
} from "@zenml/hashi/components/PushLayout";

/** A detail screen and the side panel that pushes it aside; Escape closes the panel */
export function DetailPanelLayout({
	open,
	panel,
	children,
	onClose,
	presenceKey = "detail-panel",
	resizeLabel,
	defaultWidth = 440,
}: {
	open: boolean;
	panel?: ReactNode;
	children: ReactNode;
	onClose(): void;
	presenceKey?: string;
	resizeLabel: string;
	/** The panel's width when it first opens, e.g. wide enough for its tabs */
	defaultWidth?: number;
}) {
	const [ref, room] = useElementWidth<HTMLDivElement>();
	const [width, setWidth] = useState(defaultWidth);
	return (
		<PushLayout
			ref={ref}
			className="min-h-0"
			onKeyDown={(event) => {
				if (
					open &&
					event.key === "Escape" &&
					!event.defaultPrevented &&
					!(
						event.target instanceof Element &&
						event.target.closest('[role="dialog"],[role="alertdialog"]')
					)
				) {
					event.preventDefault();
					onClose();
				}
			}}
		>
			<PushLayoutContent className="min-h-0 overflow-hidden">
				{children}
			</PushLayoutContent>
			<PushLayoutSlot
				open={open}
				presenceKey={presenceKey}
				room={room}
				width={width}
				onResize={setWidth}
				onCollapse={onClose}
				resizeLabel={resizeLabel}
				ground="card"
				className="min-h-0 [&>aside]:w-full"
			>
				{panel}
			</PushLayoutSlot>
		</PushLayout>
	);
}
