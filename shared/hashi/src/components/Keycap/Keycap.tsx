import type { ComponentProps } from "react";

import { cn } from "@zenml/hashi/lib/utils";

type KeycapOwnProps = {
	children: string;
	/** `outline` is the 20 px bordered cap; `soft` is the find field's borderless chip on a muted ground */
	variant?: "outline" | "soft";
	className?: string;
};

export type KeycapProps = KeycapOwnProps &
	Omit<ComponentProps<"kbd">, keyof KeycapOwnProps | "children">;

/** One shortcut key: a 20 px cap with a hairline border. Words like "esc" widen it. */
export function Keycap({
	children,
	variant = "outline",
	className,
	...props
}: KeycapProps) {
	return (
		<kbd
			{...props}
			data-slot="keycap"
			className={cn(
				"border-border text-value text-muted-foreground inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-sm border px-1 font-sans",
				variant === "soft" &&
					"bg-muted h-auto min-w-0 rounded-sm border-0 px-1.25 py-px",
				className
			)}
		>
			{children}
		</kbd>
	);
}

type KeysOwnProps = {
	keys: readonly string[];
	variant?: KeycapProps["variant"];
	className?: string;
};

export type KeysProps = KeysOwnProps &
	Omit<ComponentProps<"span">, keyof KeysOwnProps | "children">;

/** A key combo, such as ["⌘", "K"] or ["G", "H"], read in order. */
export function Keys({ keys, variant, className, ...props }: KeysProps) {
	return (
		<span
			{...props}
			data-slot="keys"
			className={cn("flex shrink-0 gap-1", className)}
		>
			{keys.map((key, index) => (
				<Keycap key={index} variant={variant}>
					{key}
				</Keycap>
			))}
		</span>
	);
}
