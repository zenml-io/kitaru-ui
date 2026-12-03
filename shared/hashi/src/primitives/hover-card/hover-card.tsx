"use client";

import * as React from "react";
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";

import { cn } from "../../lib/utils";
import { usePortalContainer } from "../portal-provider/portal-provider";

/** A card that previews what its trigger points at, on hover or keyboard
 * focus. It never opens on click, so the trigger keeps its own action. */
function HoverCard({
	...props
}: React.ComponentProps<typeof PreviewCardPrimitive.Root>) {
	return <PreviewCardPrimitive.Root {...props} />;
}

function HoverCardTrigger({
	...props
}: React.ComponentProps<typeof PreviewCardPrimitive.Trigger>) {
	return (
		<PreviewCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
	);
}

function HoverCardContent({
	className,
	align = "center",
	side = "bottom",
	sideOffset = 6,
	anchor,
	container,
	...props
}: React.ComponentProps<typeof PreviewCardPrimitive.Popup> & {
	align?: React.ComponentProps<typeof PreviewCardPrimitive.Positioner>["align"];
	side?: React.ComponentProps<typeof PreviewCardPrimitive.Positioner>["side"];
	sideOffset?: number;
	/** Positions against something other than the trigger, such as the row
	 * that holds it. */
	anchor?: React.ComponentProps<
		typeof PreviewCardPrimitive.Positioner
	>["anchor"];
	container?: React.ComponentProps<
		typeof PreviewCardPrimitive.Portal
	>["container"];
}) {
	const portalContainer = usePortalContainer(container);
	return (
		<PreviewCardPrimitive.Portal
			{...(portalContainer !== undefined && { container: portalContainer })}
		>
			<PreviewCardPrimitive.Positioner
				align={align}
				side={side}
				sideOffset={sideOffset}
				anchor={anchor}
				className="z-50"
			>
				<PreviewCardPrimitive.Popup
					data-slot="hover-card-content"
					className={cn(
						"border-border bg-popover text-popover-foreground z-50 w-72 rounded-(--menu-radius) border p-4 shadow-md outline-hidden",
						"data-[open]:animate-in data-[open]:fade-in-0 data-[open]:zoom-in-95",
						"data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:zoom-out-95",
						"data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
						"data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2",
						className
					)}
					{...props}
				/>
			</PreviewCardPrimitive.Positioner>
		</PreviewCardPrimitive.Portal>
	);
}

export { HoverCard, HoverCardTrigger, HoverCardContent };
