import type { ComponentProps, ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

type KeycapOwnProps = {
	children: ReactNode;
	/** `outline` is the 20 px bordered cap; `soft` is the find field's borderless chip on a muted ground;
	 * `inverse` takes the text color of the button it sits on, for a shortcut after a button label */
	variant?: "outline" | "soft" | "inverse";
	/** `sm` is the 16 px cap that holds a 10 px icon, one key per cap */
	size?: "default" | "sm";
	className?: string;
};

export type KeycapProps = KeycapOwnProps &
	Omit<ComponentProps<"kbd">, keyof KeycapOwnProps | "children">;

/** One shortcut key: a 20 px cap with a hairline border. Words like "esc" widen it. */
export function Keycap({
	children,
	variant = "outline",
	size = "default",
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
				variant === "inverse" && "border-current/40 text-current",
				size === "sm" &&
					"size-4 min-w-0 rounded-(--control-radius) p-0 [&_svg]:size-2.5! [&_svg]:stroke-[2.25]",
				className
			)}
		>
			{children}
		</kbd>
	);
}

type KeysOwnProps = {
	keys: readonly ReactNode[];
	variant?: KeycapProps["variant"];
	size?: KeycapProps["size"];
	className?: string;
};

export type KeysProps = KeysOwnProps &
	Omit<ComponentProps<"span">, keyof KeysOwnProps | "children">;

/** A key combo, such as ["⌘", "K"] or ["G", "H"], read in order. A key may be an icon. */
export function Keys({ keys, variant, size, className, ...props }: KeysProps) {
	return (
		<span
			{...props}
			data-slot="keys"
			className={cn("flex shrink-0 gap-1", className)}
		>
			{keys.map((key, index) => (
				<Keycap key={index} variant={variant} size={size}>
					{key}
				</Keycap>
			))}
		</span>
	);
}
