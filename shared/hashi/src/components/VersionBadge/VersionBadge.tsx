import type { ReactNode } from "react";
import { CellBadge } from "@zenml/hashi/components/CellBadge";

/** A version in a table cell (`v12`, `0.94.1`, a version name): one mono badge, truncated to its column. */
function VersionBadge({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<CellBadge mono tone="info" className={className}>
			{children}
		</CellBadge>
	);
}

/** A host link's classes when it wraps the badge: it sits above the row's link and never underlines. */
const versionBadgeLinkClass =
	"pointer-events-auto relative z-10 inline-flex max-w-full min-w-0 rounded-sm focus-visible:outline-2 focus-visible:outline-ring";

export { VersionBadge, versionBadgeLinkClass };
