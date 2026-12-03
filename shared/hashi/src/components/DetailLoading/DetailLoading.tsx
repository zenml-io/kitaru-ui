import { Skeleton } from "@zenml/hashi/primitives/skeleton";
import { ListLoading } from "@zenml/hashi/components/ListLoading";

/**
 * A detail screen, or one of its tabs or panels, while its data loads. `list`
 * stands in for a tab whose content is a list; `panel` for any other content.
 */
export function DetailLoading({
	label,
	variant = "panel",
}: {
	label: string;
	variant?: "panel" | "list";
}) {
	if (variant === "list") return <ListLoading label={label} />;
	return (
		<div role="status" aria-label={label} className="p-5">
			<Skeleton className="h-52 w-full" />
		</div>
	);
}
