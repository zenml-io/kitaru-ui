import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";

import { cn } from "../../lib/utils";

function Tabs({
	className,
	orientation = "horizontal",
	...props
}: React.ComponentProps<typeof TabsPrimitive.Root> & {
	orientation?: "horizontal" | "vertical";
}) {
	return (
		<TabsPrimitive.Root
			data-slot="tabs"
			data-orientation={orientation}
			orientation={orientation}
			className={cn(
				"group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
				className
			)}
			{...props}
		/>
	);
}

const tabsListVariants = cva(
	"group/tabs-list relative inline-flex w-fit items-center justify-center rounded-lg p-(--tabs-list-padding) text-muted-foreground group-data-[orientation=horizontal]/tabs:h-(--tabs-list-height) group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none",
	{
		variants: {
			variant: {
				default: "bg-muted",
				line: "gap-(--tabs-gap) bg-transparent",
			},
			// The trigger reads its text size from these vars, so a brand can
			// retune the small row without another class.
			size: {
				default: "",
				sm: "[--tabs-font-size:0.75rem] [--tabs-line-height:1rem]",
			},
			// The open line tab's color: primary for page tabs, foreground for
			// tabs inside panels and drawers. Triggers read it through data-tone.
			tone: {
				primary: "",
				foreground: "",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
			tone: "primary",
		},
	}
);

function TabsList({
	className,
	variant = "default",
	size = "default",
	tone = "primary",
	...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
	VariantProps<typeof tabsListVariants>) {
	return (
		<TabsPrimitive.List
			data-slot="tabs-list"
			data-variant={variant}
			data-size={size}
			data-tone={tone}
			className={cn(tabsListVariants({ variant, size, tone }), className)}
			{...props}
		/>
	);
}

function TabsTrigger({
	className,
	...props
}: React.ComponentProps<typeof TabsPrimitive.Tab>) {
	return (
		<TabsPrimitive.Tab
			data-slot="tabs-trigger"
			className={cn(
				"hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:text-muted-foreground dark:hover:text-foreground relative mb-(--tabs-trigger-mb) inline-flex h-(--tabs-trigger-height) flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-(--control-radius) border border-transparent px-(--tabs-trigger-px) pt-(--tabs-trigger-py) pb-(--tabs-trigger-pb) text-(length:--tabs-font-size) leading-(--tabs-line-height) font-medium whitespace-nowrap text-(--tabs-foreground) transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-3 focus-visible:outline-1 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 group-data-[variant=default]/tabs-list:data-[active]:shadow-sm group-data-[variant=line]/tabs-list:data-[active]:shadow-none data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[disabled]:hover:text-(--tabs-foreground) [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
				"group-data-[variant=line]/tabs-list:data-[active]:text-primary dark:group-data-[variant=line]/tabs-list:data-[active]:text-primary group-data-[tone=foreground]/tabs-list:group-data-[variant=line]/tabs-list:data-[active]:text-foreground dark:group-data-[tone=foreground]/tabs-list:group-data-[variant=line]/tabs-list:data-[active]:text-foreground group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-[active]:bg-transparent dark:group-data-[variant=line]/tabs-list:data-[active]:border-transparent dark:group-data-[variant=line]/tabs-list:data-[active]:bg-transparent",
				"data-[active]:bg-background data-[active]:text-foreground dark:data-[active]:border-input dark:data-[active]:bg-input/30 dark:data-[active]:text-foreground",
				"after:bg-foreground group-data-[variant=line]/tabs-list:after:bg-primary after:absolute after:opacity-0 after:transition-opacity group-has-[[data-slot=tabs-indicator]]/tabs-list:after:hidden group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-(--tabs-underline-offset) group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[active]:after:opacity-100",
				className
			)}
			{...props}
		/>
	);
}

// One underline for the whole list that follows the open tab, in place of
// each trigger's own. Base UI sets --active-tab-left and --active-tab-width.
function TabsIndicator({
	className,
	...props
}: React.ComponentProps<typeof TabsPrimitive.Indicator>) {
	return (
		<TabsPrimitive.Indicator
			data-slot="tabs-indicator"
			className={cn(
				"bg-primary absolute bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) rounded-full",
				className
			)}
			{...props}
		/>
	);
}

function TabsContent({
	className,
	...props
}: React.ComponentProps<typeof TabsPrimitive.Panel>) {
	return (
		<TabsPrimitive.Panel
			data-slot="tabs-content"
			className={cn("flex-1 outline-none", className)}
			{...props}
		/>
	);
}

export { Tabs, TabsList, TabsTrigger, TabsIndicator, TabsContent };
