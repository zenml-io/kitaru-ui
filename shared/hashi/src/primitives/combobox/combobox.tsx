"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../button/button";
import { Input } from "../input/input";
import { GlideHighlight } from "../../components/GlideHighlight/GlideHighlight";
import { usePortalContainer } from "../portal-provider/portal-provider";

const Combobox = ComboboxPrimitive.Root;
const ComboboxValue = ComboboxPrimitive.Value;

function ComboboxTrigger({
	className,
	children,
	...props
}: ComboboxPrimitive.Trigger.Props) {
	return (
		<ComboboxPrimitive.Trigger
			data-slot="combobox-trigger"
			render={<Button variant="outline" />}
			className={cn("min-w-0 justify-between gap-2", className)}
			{...props}
		>
			{children}
			<ChevronDown
				aria-hidden="true"
				className="size-4 shrink-0 text-muted-foreground"
			/>
		</ComboboxPrimitive.Trigger>
	);
}

function ComboboxInput({ className, ...props }: ComboboxPrimitive.Input.Props) {
	return (
		<ComboboxPrimitive.Input
			data-slot="combobox-input"
			render={<Input />}
			className={cn("w-full", className)}
			{...props}
		/>
	);
}

function ComboboxContent({
	className,
	side = "bottom",
	sideOffset = 4,
	align = "start",
	anchor,
	container,
	...props
}: ComboboxPrimitive.Popup.Props &
	Pick<
		ComboboxPrimitive.Positioner.Props,
		"side" | "sideOffset" | "align" | "anchor"
	> & {
		/** Where the popup mounts; the host's portal container by default, as every other Hashi overlay */
		container?: ComboboxPrimitive.Portal.Props["container"];
	}) {
	const portalContainer = usePortalContainer(container);
	return (
		<ComboboxPrimitive.Portal
			{...(portalContainer !== undefined && { container: portalContainer })}
		>
			<ComboboxPrimitive.Positioner
				side={side}
				sideOffset={sideOffset}
				align={align}
				anchor={anchor}
				collisionPadding={8}
				className="z-50"
			>
				<ComboboxPrimitive.Popup
					data-slot="combobox-content"
					className={cn(
						"bg-popover text-popover-foreground flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-64 origin-(--transform-origin) flex-col gap-2 rounded-md border p-2 shadow-md outline-none",
						className
					)}
					{...props}
				/>
			</ComboboxPrimitive.Positioner>
		</ComboboxPrimitive.Portal>
	);
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
	return (
		<ComboboxPrimitive.List
			data-slot="combobox-list"
			// One highlight glides between options, as in the bots sidebar
			render={
				<GlideHighlight
					rowSelector="[data-slot=combobox-item]"
					activeSelector="[data-highlighted]"
					highlightClassName="inset-x-0"
				/>
			}
			className={cn(
				"max-h-72 min-h-0 overflow-y-auto overscroll-contain",
				className
			)}
			{...props}
		/>
	);
}

function ComboboxItem({
	className,
	children,
	...props
}: ComboboxPrimitive.Item.Props) {
	return (
		<ComboboxPrimitive.Item
			data-slot="combobox-item"
			className={cn(
				"data-[highlighted]:text-accent-foreground relative flex min-h-8 cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
				className
			)}
			{...props}
		>
			{children}
			<ComboboxPrimitive.ItemIndicator className="absolute right-2 flex size-4 items-center justify-center">
				<Check aria-hidden="true" className="size-4" />
			</ComboboxPrimitive.ItemIndicator>
		</ComboboxPrimitive.Item>
	);
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
	return (
		<ComboboxPrimitive.Empty
			data-slot="combobox-empty"
			className={cn(
				// Base UI always mounts Empty (it is the live region that announces
				// "no results"), so it must collapse while it has nothing to say.
				"text-muted-foreground px-2 py-6 text-center text-sm empty:p-0",
				className
			)}
			{...props}
		/>
	);
}

function ComboboxSeparator({
	className,
	...props
}: ComboboxPrimitive.Separator.Props) {
	return (
		<ComboboxPrimitive.Separator
			data-slot="combobox-separator"
			className={cn("bg-border -mx-1 my-1 h-px", className)}
			{...props}
		/>
	);
}

export {
	Combobox,
	ComboboxTrigger,
	ComboboxValue,
	ComboboxInput,
	ComboboxContent,
	ComboboxList,
	ComboboxItem,
	ComboboxEmpty,
	ComboboxSeparator,
};
