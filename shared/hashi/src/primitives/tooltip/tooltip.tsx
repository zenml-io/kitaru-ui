"use client";

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

import { cn } from "../../lib/utils";
import { usePortalContainer } from "../portal-provider/portal-provider";

/** Default open delay for every tooltip; TruncationHints and hover popovers reuse it so all hints open at one pace */
const TOOLTIP_DELAY = 300;

function TooltipProvider({
	delay = TOOLTIP_DELAY,
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
	return (
		<TooltipPrimitive.Provider
			data-slot="tooltip-provider"
			delay={delay}
			{...props}
		/>
	);
}

function Tooltip({
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
	return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
	// The marker outlives a caller's render that swaps data-slot for its own, so TruncationHints can still tell this
	// element already has a tooltip
	return (
		<TooltipPrimitive.Trigger
			data-slot="tooltip-trigger"
			data-tooltip-trigger=""
			{...props}
		/>
	);
}

function TooltipPortal({
	container,
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Portal>) {
	const portalContainer = usePortalContainer(container);
	return (
		<TooltipPrimitive.Portal
			data-slot="tooltip-portal"
			{...(portalContainer !== undefined && { container: portalContainer })}
			{...props}
		/>
	);
}

function TooltipContent({
	className,
	sideOffset = 0,
	side = "top",
	align = "center",
	collisionPadding = 5,
	children,
	note,
	keys,
	container,
	anchor,
	...props
}: React.ComponentProps<typeof TooltipPrimitive.Popup> &
	Pick<
		React.ComponentProps<typeof TooltipPrimitive.Positioner>,
		"align" | "collisionPadding" | "anchor"
	> & {
		sideOffset?: number;
		side?: "top" | "bottom" | "left" | "right";
		/** A quieter second phrase after the label. */
		note?: React.ReactNode;
		/** The control's shortcut as keycaps after the label: one key, or one per key of a chord. */
		keys?: string | readonly string[];
		container?: React.ComponentProps<
			typeof TooltipPrimitive.Portal
		>["container"];
	}) {
	return (
		<TooltipPortal container={container}>
			<TooltipPrimitive.Positioner
				sideOffset={sideOffset}
				side={side}
				align={align}
				collisionPadding={collisionPadding}
				anchor={anchor}
				className="z-50"
			>
				<TooltipPrimitive.Popup
					data-slot="tooltip-content"
					className={cn(
						"animate-in fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:zoom-out-95 z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-(--tooltip-radius) bg-(--tooltip-bg) px-(--tooltip-px) py-1.5 text-xs font-(weight:--tooltip-weight) text-balance text-(--tooltip-foreground) shadow-(--tooltip-shadow)",
						className
					)}
					{...props}
				>
					{children}
					{note != null && (
						<span
							data-slot="tooltip-note"
							className="font-normal text-(--tooltip-note)"
						>
							{note}
						</span>
					)}
					{keys != null &&
						(typeof keys === "string" ? [keys] : keys).map((key, index) => (
							<kbd
								key={`${index}-${key}`}
								data-slot="tooltip-kbd"
								className="rounded-sm bg-(--tooltip-kbd) px-1 font-sans text-xs font-normal text-(--tooltip-kbd-foreground)"
							>
								{key}
							</kbd>
						))}
				</TooltipPrimitive.Popup>
			</TooltipPrimitive.Positioner>
		</TooltipPortal>
	);
}

export {
	TOOLTIP_DELAY,
	Tooltip,
	TooltipTrigger,
	TooltipContent,
	TooltipPortal,
	TooltipProvider,
};
