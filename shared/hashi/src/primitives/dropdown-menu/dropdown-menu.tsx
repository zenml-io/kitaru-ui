"use client";

import * as React from "react";
import { Check, ChevronRight, Circle } from "lucide-react";
import { Menu as DropdownMenuPrimitive } from "@base-ui/react/menu";

import { cn } from "../../lib/utils";
import { GlideHighlight } from "../../components/GlideHighlight/GlideHighlight";

import { usePortalContainer } from "../portal-provider/portal-provider";

// One highlight glides between a menu's rows, as in the bots sidebar; rows paint no hover of their own.
// The keyboard's item (data-highlighted) holds it when the pointer leaves.
const menuGlide = (
	<GlideHighlight
		rowSelector="[role=menuitem], [data-slot=dropdown-menu-checkbox-item], [data-slot=dropdown-menu-radio-item]"
		activeSelector="[data-highlighted]"
		highlightClassName="inset-x-(--menu-padding)"
	/>
);

function DropdownMenu({
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
	return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}

function DropdownMenuPortal({
	container,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
	const portalContainer = usePortalContainer(container);
	return (
		<DropdownMenuPrimitive.Portal
			data-slot="dropdown-menu-portal"
			{...(portalContainer !== undefined && { container: portalContainer })}
			{...props}
		/>
	);
}

function DropdownMenuTrigger({
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
	return (
		<DropdownMenuPrimitive.Trigger
			data-slot="dropdown-menu-trigger"
			{...props}
		/>
	);
}

function DropdownMenuContent({
	className,
	sideOffset = 4,
	side,
	align,
	container,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Popup> & {
	sideOffset?: number;
	side?: React.ComponentProps<typeof DropdownMenuPrimitive.Positioner>["side"];
	align?: "start" | "center" | "end";
	container?: React.ComponentProps<
		typeof DropdownMenuPrimitive.Portal
	>["container"];
}) {
	return (
		<DropdownMenuPortal container={container}>
			<DropdownMenuPrimitive.Positioner
				sideOffset={sideOffset}
				side={side}
				align={align}
				collisionPadding={8}
				className="z-50"
			>
				<DropdownMenuPrimitive.Popup
					data-slot="dropdown-menu-content"
					render={menuGlide}
					className={cn(
						"bg-popover text-popover-foreground data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:zoom-out-95 data-[open]:animate-in data-[open]:fade-in-0 data-[open]:zoom-in-95 relative z-50 [display:var(--menu-display)] max-h-(--available-height) min-w-[8rem] origin-(--transform-origin) flex-col gap-(--menu-gap) overflow-x-hidden overflow-y-auto rounded-(--menu-radius) border p-(--menu-padding) shadow-md *:shrink-0",
						className
					)}
					{...props}
				/>
			</DropdownMenuPrimitive.Positioner>
		</DropdownMenuPortal>
	);
}

function DropdownMenuGroup({
	className,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
	return (
		<DropdownMenuPrimitive.Group
			data-slot="dropdown-menu-group"
			className={cn(
				"[display:var(--menu-display)] flex-col gap-(--menu-gap) *:shrink-0",
				className
			)}
			{...props}
		/>
	);
}

function DropdownMenuItem({
	className,
	inset,
	variant = "default",
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
	inset?: boolean;
	variant?: "default" | "destructive";
}) {
	return (
		<DropdownMenuPrimitive.Item
			data-slot="dropdown-menu-item"
			data-inset={inset}
			data-variant={variant}
			className={cn(
				"focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:text-destructive! relative flex h-[var(--menu-row-h,auto)] cursor-pointer items-center gap-[var(--menu-row-gap,0.5rem)] rounded-sm px-2 py-1.5 text-sm outline-hidden select-none has-[>svg:first-child]:[--menu-row-gap:var(--menu-item-gap-icon)] has-[>svg:first-child]:[--menu-row-h:var(--menu-item-height-icon)] data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--menu-icon-size) [&_svg:not([class*='text-'])]:text-(color:--menu-icon-color)",
				className
			)}
			{...props}
		/>
	);
}

function DropdownMenuCheckboxItem({
	className,
	children,
	checked,
	onCheckedChange,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
	return (
		<DropdownMenuPrimitive.CheckboxItem
			data-slot="dropdown-menu-checkbox-item"
			className={cn(
				"focus:text-accent-foreground relative flex cursor-pointer items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
				className
			)}
			checked={checked}
			onCheckedChange={onCheckedChange}
			{...props}
		>
			<span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
				<DropdownMenuPrimitive.CheckboxItemIndicator>
					<Check className="size-4" />
				</DropdownMenuPrimitive.CheckboxItemIndicator>
			</span>
			{children}
		</DropdownMenuPrimitive.CheckboxItem>
	);
}

function DropdownMenuRadioGroup({
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
	return (
		<DropdownMenuPrimitive.RadioGroup
			data-slot="dropdown-menu-radio-group"
			{...props}
		/>
	);
}

function DropdownMenuRadioItem({
	className,
	children,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
	return (
		<DropdownMenuPrimitive.RadioItem
			data-slot="dropdown-menu-radio-item"
			className={cn(
				"focus:text-accent-foreground relative flex cursor-pointer items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
				className
			)}
			{...props}
		>
			<span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
				<DropdownMenuPrimitive.RadioItemIndicator>
					<Circle className="size-2 fill-current" />
				</DropdownMenuPrimitive.RadioItemIndicator>
			</span>
			{children}
		</DropdownMenuPrimitive.RadioItem>
	);
}

function DropdownMenuLabel({
	className,
	inset,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.GroupLabel> & {
	inset?: boolean;
}) {
	return (
		<DropdownMenuPrimitive.GroupLabel
			data-slot="dropdown-menu-label"
			data-inset={inset}
			className={cn(
				"px-2 py-1.5 text-sm font-medium data-[inset]:pl-8",
				className
			)}
			{...props}
		/>
	);
}

function DropdownMenuSeparator({
	className,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
	return (
		<DropdownMenuPrimitive.Separator
			data-slot="dropdown-menu-separator"
			className={cn(
				"mx-(--menu-separator-mx) my-(--menu-separator-my) h-px bg-(--menu-separator)",
				className
			)}
			{...props}
		/>
	);
}

function DropdownMenuShortcut({
	className,
	...props
}: React.ComponentProps<"span">) {
	return (
		<span
			data-slot="dropdown-menu-shortcut"
			className={cn(
				"text-muted-foreground ml-auto text-xs tracking-widest",
				className
			)}
			{...props}
		/>
	);
}

function DropdownMenuSub({
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubmenuRoot>) {
	return (
		<DropdownMenuPrimitive.SubmenuRoot
			data-slot="dropdown-menu-sub"
			{...props}
		/>
	);
}

function DropdownMenuSubTrigger({
	className,
	inset,
	children,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubmenuTrigger> & {
	inset?: boolean;
}) {
	return (
		<DropdownMenuPrimitive.SubmenuTrigger
			data-slot="dropdown-menu-sub-trigger"
			data-inset={inset}
			className={cn(
				"focus:text-accent-foreground data-[open]:text-accent-foreground relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--menu-icon-size) [&_svg:not([class*='text-'])]:text-(color:--menu-icon-color)",
				className
			)}
			{...props}
		>
			{children}
			<ChevronRight className="ml-auto size-4" />
		</DropdownMenuPrimitive.SubmenuTrigger>
	);
}

function DropdownMenuSubContent({
	className,
	...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Popup> & {
	sideOffset?: number;
}) {
	return (
		<DropdownMenuPortal>
			<DropdownMenuPrimitive.Positioner className="z-50">
				<DropdownMenuPrimitive.Popup
					data-slot="dropdown-menu-sub-content"
					render={menuGlide}
					className={cn(
						"bg-popover text-popover-foreground data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:zoom-out-95 data-[open]:animate-in data-[open]:fade-in-0 data-[open]:zoom-in-95 z-50 [display:var(--menu-display)] min-w-[8rem] origin-(--transform-origin) flex-col gap-(--menu-gap) overflow-hidden rounded-(--menu-radius) border p-(--menu-padding) shadow-lg *:shrink-0",
						className
					)}
					{...props}
				/>
			</DropdownMenuPrimitive.Positioner>
		</DropdownMenuPortal>
	);
}

export {
	DropdownMenu,
	DropdownMenuPortal,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuItem,
	DropdownMenuCheckboxItem,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuSub,
	DropdownMenuSubTrigger,
	DropdownMenuSubContent,
};
