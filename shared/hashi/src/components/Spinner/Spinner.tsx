import type { ComponentProps } from "react";

import { cn } from "@zenml/hashi/lib/utils";

type SpinnerOwnProps = {
	size?: number;
	className?: string;
};

type SpinnerProps = SpinnerOwnProps &
	Omit<ComponentProps<"svg">, keyof SpinnerOwnProps | "children">;

/** Decorative pending mark. The containing button or row provides accessible state. */
export function Spinner({ size = 14, className, ...props }: SpinnerProps) {
	return (
		<svg
			{...props}
			data-slot="spinner"
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden
			className={cn(
				"shrink-0 animate-spin motion-reduce:animate-none",
				className
			)}
		>
			<circle
				cx="12"
				cy="12"
				r="9"
				stroke="currentColor"
				strokeOpacity="0.25"
				strokeWidth="2.5"
			/>
			<path
				d="M21 12a9 9 0 0 0-9-9"
				stroke="currentColor"
				strokeWidth="2.5"
				strokeLinecap="round"
			/>
		</svg>
	);
}
