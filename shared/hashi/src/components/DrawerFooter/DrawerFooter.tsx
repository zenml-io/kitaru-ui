import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export interface DrawerFooterProps {
	children: ReactNode;
	className?: string;
}

/** The 56px footer closing a detail drawer, for its destructive link. */
export function DrawerFooter({ children, className }: DrawerFooterProps) {
	return (
		<footer
			data-slot="drawer-footer"
			className={cn(
				"border-muted flex h-14 shrink-0 items-center gap-2 border-t px-5",
				className
			)}
		>
			{children}
		</footer>
	);
}
