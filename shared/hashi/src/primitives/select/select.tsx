"use client";

import * as React from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { Select as SelectPrimitive } from "@base-ui/react/select";

import { cn } from "../../lib/utils";
import { GlideHighlight } from "../../components/GlideHighlight/GlideHighlight";

import { usePortalContainer } from "../portal-provider/portal-provider";

const Select = SelectPrimitive.Root;

function SelectPortal({
	container,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Portal>) {
	const portalContainer = usePortalContainer(container);
	return (
		<SelectPrimitive.Portal
			data-slot="select-portal"
			{...(portalContainer !== undefined && { container: portalContainer })}
			{...props}
		/>
	);
}

function SelectGroup({
	...props
}: React.ComponentProps<typeof SelectPrimitive.Group>) {
	return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

function SelectValue({
	...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
	return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

function SelectTrigger({
	className,
	size = "default",
	children,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
	size?: "sm" | "default";
}) {
	return (
		<SelectPrimitive.Trigger
			data-slot="select-trigger"
			data-size={size}
			className={cn(
				"border-input focus-visible:border-ring aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[placeholder]:text-muted-foreground dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40 [&_svg:not([class*='text-'])]:text-muted-foreground flex w-fit cursor-pointer items-center justify-between gap-2 rounded-(--field-radius) border bg-white px-(--field-px) py-2 text-sm whitespace-nowrap transition-[color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-[color:var(--field-ring,color-mix(in_oklab,var(--ring)_50%,transparent))] disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-(--field-height) data-[size=sm]:h-(--field-height-sm) *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
				className
			)}
			{...props}
		>
			{children}
			<SelectPrimitive.Icon>
				<ChevronDown className="size-4 opacity-50" />
			</SelectPrimitive.Icon>
		</SelectPrimitive.Trigger>
	);
}

function SelectContent({
	className,
	children,
	side,
	align,
	sideOffset,
	collisionPadding,
	alignItemWithTrigger,
	container,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Popup> & {
	side?: React.ComponentProps<typeof SelectPrimitive.Positioner>["side"];
	align?: React.ComponentProps<typeof SelectPrimitive.Positioner>["align"];
	sideOffset?: React.ComponentProps<
		typeof SelectPrimitive.Positioner
	>["sideOffset"];
	collisionPadding?: React.ComponentProps<
		typeof SelectPrimitive.Positioner
	>["collisionPadding"];
	alignItemWithTrigger?: React.ComponentProps<
		typeof SelectPrimitive.Positioner
	>["alignItemWithTrigger"];
	container?: React.ComponentProps<typeof SelectPrimitive.Portal>["container"];
}) {
	const positionerProps = {
		...(side !== undefined && { side }),
		...(align !== undefined && { align }),
		...(sideOffset !== undefined && { sideOffset }),
		...(collisionPadding !== undefined && { collisionPadding }),
		...(alignItemWithTrigger !== undefined && { alignItemWithTrigger }),
	};

	return (
		<SelectPortal container={container}>
			{/* left-0: Base UI measures the list before it places it. Without a left edge
			    the list sits squeezed at its static position, long options wrap, and the
			    inflated height makes the popup fill the viewport. */}
			<SelectPrimitive.Positioner className="left-0 z-50" {...positionerProps}>
				<SelectPrimitive.Popup
					data-slot="select-content"
					className={cn(
						"bg-popover text-popover-foreground data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:zoom-out-95 data-[open]:animate-in data-[open]:fade-in-0 data-[open]:zoom-in-95 relative z-50 max-h-(--available-height) min-w-[8rem] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md border shadow-md",
						className
					)}
					{...props}
				>
					<SelectScrollUpButton />
					{/* One highlight glides between options, as in the bots sidebar */}
					<GlideHighlight
						className="p-1"
						rowSelector="[data-slot=select-item]"
						activeSelector="[data-highlighted]"
					>
						{children}
					</GlideHighlight>
					<SelectScrollDownButton />
				</SelectPrimitive.Popup>
			</SelectPrimitive.Positioner>
		</SelectPortal>
	);
}

function SelectLabel({
	className,
	...props
}: React.ComponentProps<typeof SelectPrimitive.GroupLabel>) {
	return (
		<SelectPrimitive.GroupLabel
			data-slot="select-label"
			className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
			{...props}
		/>
	);
}

function SelectItem({
	className,
	children,
	description,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & {
	description?: React.ReactNode;
}) {
	return (
		<SelectPrimitive.Item
			data-slot="select-item"
			className={cn(
				"focus:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex w-full cursor-pointer items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
				description && "items-start py-2",
				className
			)}
			{...props}
		>
			<span
				data-slot="select-item-indicator"
				className="absolute right-2 flex size-3.5 items-center justify-center"
			>
				<SelectPrimitive.ItemIndicator>
					<Check className="size-4" />
				</SelectPrimitive.ItemIndicator>
			</span>
			<div className="min-w-0">
				<SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
				{description ? (
					<span
						data-slot="select-item-description"
						className="block text-xs text-muted-foreground"
					>
						{description}
					</span>
				) : null}
			</div>
		</SelectPrimitive.Item>
	);
}

function SelectSeparator({
	className,
	...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
	return (
		<SelectPrimitive.Separator
			data-slot="select-separator"
			className={cn("bg-border pointer-events-none -mx-1 my-1 h-px", className)}
			{...props}
		/>
	);
}

function SelectScrollUpButton({
	className,
	...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
	return (
		<SelectPrimitive.ScrollUpArrow
			data-slot="select-scroll-up-button"
			className={cn(
				"flex cursor-pointer items-center justify-center py-1",
				className
			)}
			{...props}
		>
			<ChevronUp className="size-4" />
		</SelectPrimitive.ScrollUpArrow>
	);
}

function SelectScrollDownButton({
	className,
	...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
	return (
		<SelectPrimitive.ScrollDownArrow
			data-slot="select-scroll-down-button"
			className={cn(
				"flex cursor-pointer items-center justify-center py-1",
				className
			)}
			{...props}
		>
			<ChevronDown className="size-4" />
		</SelectPrimitive.ScrollDownArrow>
	);
}

export {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectScrollDownButton,
	SelectScrollUpButton,
	SelectSeparator,
	SelectPortal,
	SelectTrigger,
	SelectValue,
};
