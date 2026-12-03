import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";

import { cn } from "../../lib/utils";

const buttonVariants = cva(
	"inline-flex shrink-0 cursor-pointer items-center justify-center gap-(--control-gap) rounded-(--control-radius) text-sm font-medium whitespace-nowrap transition-all active:scale-(--control-press) outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-(--control-disabled-opacity) aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				default:
					"bg-button-primary text-button-primary-foreground hover:bg-button-primary/90",
				destructive:
					"bg-destructive text-white hover:bg-[color-mix(in_oklab,var(--color-destructive)_88%,black)] focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
				outline:
					"border border-input bg-white hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:hover:bg-input/50",
				secondary:
					"bg-secondary text-secondary-foreground hover:bg-secondary/80",
				// Bordered destructive text: the quieter danger action beside a
				// neutral outline button, where a solid fill would shout.
				"outline-destructive":
					"border border-destructive-border bg-white text-destructive hover:bg-destructive-muted focus-visible:border-destructive focus-visible:ring-destructive/20 dark:bg-input/30 dark:hover:bg-destructive-muted dark:focus-visible:ring-destructive/40",
				// --button-ghost-foreground is unset outside a brand that sets
				// it, so the color stays inherited.
				ghost:
					"text-(color:--button-ghost-foreground) hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
				link: "text-primary underline-offset-4 hover:underline",
			},
			size: {
				default:
					"h-(--control-height) px-(--control-px) py-2 has-[>svg]:px-(--control-px-icon)",
				xs: "h-(--control-height-xs) gap-(--control-gap-xs) rounded-(--control-radius) px-(--control-px-xs) text-xs has-[>svg]:px-(--control-px-icon-xs) [&_svg:not([class*='size-'])]:size-3",
				sm: "h-(--control-height-sm) gap-(--control-gap-sm) rounded-(--control-radius) px-(--control-px-sm) has-[>svg]:px-(--control-px-icon-sm)",
				// A brand may round its largest size apart through --control-radius-lg
				lg: "h-(--control-height-lg) rounded-[var(--control-radius-lg,var(--control-radius))] px-(--control-px-lg) has-[>svg]:px-(--control-px-icon-lg)",
				icon: "size-(--control-height)",
				"icon-xs":
					"size-(--control-height-xs) rounded-(--control-radius) [&_svg:not([class*='size-'])]:size-3",
				"icon-sm": "size-(--control-height-sm)",
				"icon-lg":
					"size-(--control-height-lg) rounded-[var(--control-radius-lg,var(--control-radius))]",
			},
		},
		// Ghost buttons sit flush with text, so a brand may give them less side
		// padding through --control-px-ghost. Unset, each size keeps its own.
		compoundVariants: [
			{
				variant: "ghost",
				size: "default",
				className:
					"px-[var(--control-px-ghost,var(--control-px))] has-[>svg]:px-[var(--control-px-ghost,var(--control-px-icon))]",
			},
			{
				variant: "ghost",
				size: "sm",
				className:
					"px-[var(--control-px-ghost,var(--control-px-sm))] has-[>svg]:px-[var(--control-px-ghost,var(--control-px-icon-sm))]",
			},
			{
				variant: "ghost",
				size: "xs",
				className:
					"px-[var(--control-px-ghost,var(--control-px-xs))] has-[>svg]:px-[var(--control-px-ghost,var(--control-px-icon-xs))]",
			},
			{
				variant: "ghost",
				size: "lg",
				className:
					"px-[var(--control-px-ghost,var(--control-px-lg))] has-[>svg]:px-[var(--control-px-ghost,var(--control-px-icon-lg))]",
			},
		],
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	}
);

function Button({
	className,
	variant = "default",
	size = "default",
	render,
	...props
}: React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		render?: useRender.ComponentProps<"button">["render"];
	}) {
	const defaultProps = {
		"data-slot": "button",
		"data-variant": variant,
		"data-size": size,
		className: cn(buttonVariants({ variant, size, className })),
	} as React.ComponentProps<"button">;

	const element = useRender({
		render: render ?? <button />,
		props: mergeProps<"button">(defaultProps, props),
	});

	return element;
}

export { Button, buttonVariants };
