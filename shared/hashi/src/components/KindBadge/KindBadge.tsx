import { cn } from "@zenml/hashi/lib/utils";
import { Badge } from "@zenml/hashi/primitives/badge";

/** A row's kind, type or origin in a table cell: a plain neutral badge, truncated to its column. Icons are for references, so a kind has none. */
function KindBadge({
	children,
	className,
}: {
	children: string;
	className?: string;
}) {
	return (
		<Badge
			variant="neutral"
			radius="sm"
			className={cn("max-w-full min-w-0", className)}
		>
			<span className="truncate" title={children}>
				{children}
			</span>
		</Badge>
	);
}

export { KindBadge };
