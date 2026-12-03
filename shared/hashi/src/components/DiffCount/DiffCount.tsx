import type { ComponentProps } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export interface DiffCountProps extends Omit<
	ComponentProps<"span">,
	"children"
> {
	added: number;
	removed: number;
}

/** Lines a change adds and removes, as "+9 −2" in mono. */
export function DiffCount({
	added,
	removed,
	className,
	...props
}: DiffCountProps) {
	return (
		<span
			{...props}
			data-slot="diff-count"
			className={cn(
				"text-label inline-flex shrink-0 gap-1.5 font-mono tabular-nums",
				className
			)}
		>
			<span className="text-success-text">+{added}</span>
			<span className="text-destructive-text">−{removed}</span>
			<span className="sr-only">
				{added} lines added, {removed} removed
			</span>
		</span>
	);
}
