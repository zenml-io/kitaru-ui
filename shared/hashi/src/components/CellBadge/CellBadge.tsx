import type { ReactNode } from "react";
import { cn } from "@zenml/hashi/lib/utils";
import { Badge } from "@zenml/hashi/primitives/badge";

/**
 * A quiet badge for a name, version or count in a table cell. By default a
 * hairline border and no fill, so a row of them stays lighter than the row's
 * title; a `tone` swaps that for a light tint, to tell one kind of value from
 * another. It names its own border because a brand may zero `--badge-border`.
 */
function CellBadge({
	children,
	mono,
	tone,
	className,
}: {
	children: ReactNode;
	/** Object names and versions read in mono; counts and kinds in sans. */
	mono?: boolean;
	tone?: "warning" | "info";
	className?: string;
}) {
	return (
		<Badge
			variant={tone ?? "outline"}
			emphasis={tone ? "light" : undefined}
			radius="sm"
			className={cn(
				"max-w-full min-w-0",
				!tone && "border border-border text-(color:--badge-neutral-foreground)",
				mono && "font-mono",
				className
			)}
		>
			<span className="truncate">{children}</span>
		</Badge>
	);
}

export { CellBadge };
