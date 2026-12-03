import type { ComponentProps } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export interface OutputsCardProps extends ComponentProps<"aside"> {
	/** Names the card for screen readers, e.g. "Outputs" */
	"aria-label": string;
}

/**
 * The floating outputs card in a chat's right gutter (Paper 07 A1–A3): `DockSection`s stacked under each other and a
 * `SandboxBar` at the foot, on a 300px card.
 */
export function OutputsCard({
	className,
	children,
	...props
}: OutputsCardProps) {
	return (
		<aside
			{...props}
			data-slot="outputs-card"
			className={cn(
				"border-border bg-card flex w-75 flex-col overflow-clip rounded-xl border",
				className
			)}
		>
			{children}
		</aside>
	);
}
