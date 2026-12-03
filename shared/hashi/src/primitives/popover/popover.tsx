"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";

import { cn } from "../../lib/utils";
import { usePortalContainer } from "../portal-provider/portal-provider";

function Popover({
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
	return <PopoverPrimitive.Root {...props} />;
}

function PopoverTrigger({
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
	return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverPortal({
	container,
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Portal>) {
	const portalContainer = usePortalContainer(container);
	return (
		<PopoverPrimitive.Portal
			data-slot="popover-portal"
			{...(portalContainer !== undefined && { container: portalContainer })}
			{...props}
		/>
	);
}

function PopoverContent({
	className,
	align = "center",
	side = "bottom",
	sideOffset = 6,
	collisionPadding,
	anchor,
	...props
}: React.ComponentProps<typeof PopoverPrimitive.Popup> & {
	align?: React.ComponentProps<typeof PopoverPrimitive.Positioner>["align"];
	side?: React.ComponentProps<typeof PopoverPrimitive.Positioner>["side"];
	sideOffset?: number;
	/** Positions against something other than the trigger, including a virtual
	 * element. A function anchor is re-read, so a popover following a text
	 * selection tracks when the pane scrolls instead of freezing. */
	anchor?: React.ComponentProps<typeof PopoverPrimitive.Positioner>["anchor"];
	/** Space kept from the viewport edge. Left unset, Base UI's default applies. */
	collisionPadding?: React.ComponentProps<
		typeof PopoverPrimitive.Positioner
	>["collisionPadding"];
}) {
	return (
		<PopoverPortal>
			<PopoverPrimitive.Positioner
				align={align}
				side={side}
				sideOffset={sideOffset}
				anchor={anchor}
				{...(collisionPadding !== undefined && { collisionPadding })}
				className="z-50"
			>
				<PopoverPrimitive.Popup
					data-slot="popover-content"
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
			</PopoverPrimitive.Positioner>
		</PopoverPortal>
	);
}

export { Popover, PopoverTrigger, PopoverContent, PopoverPortal };
