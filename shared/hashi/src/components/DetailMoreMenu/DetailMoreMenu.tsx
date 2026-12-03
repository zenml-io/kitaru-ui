import type { ReactNode, RefObject } from "react";
import { Ellipsis } from "lucide-react";
import { Button } from "@zenml/hashi/primitives/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";

/**
 * A detail screen's ⋯ action menu, last in the tab row's actions. `children`
 * are its `DropdownMenuItem`s.
 */
export function DetailMoreMenu({
	label,
	disabled,
	triggerRef,
	children,
}: {
	/** The trigger's accessible name, such as "More run actions" */
	label: string;
	disabled?: boolean;
	/** The trigger, for a dialog opened from an item to return focus to */
	triggerRef?: RefObject<HTMLButtonElement | null>;
	children: ReactNode;
}) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						ref={triggerRef}
						size="icon-sm"
						variant="outline"
						disabled={disabled}
						aria-label={label}
					>
						<Ellipsis aria-hidden className="size-4" />
					</Button>
				}
			/>
			<DropdownMenuContent align="end">{children}</DropdownMenuContent>
		</DropdownMenu>
	);
}
