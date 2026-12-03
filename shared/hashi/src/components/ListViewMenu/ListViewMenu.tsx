import { cloneElement, type ReactElement } from "react";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";

export type ListView = { label: string; active: boolean; onSelect(): void };

/** The toolbar's View menu: the list's one view, or with `views`, the ones it can switch between */
export function ListViewMenu({
	trigger,
	...menu
}: {
	trigger: ReactElement<{ className?: string }>;
} & ({ label: string; onSelect(): void } | { views: readonly ListView[] })) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={cloneElement(trigger, {
					className: `${trigger.props.className ?? ""} min-w-max shrink-0`,
				})}
			/>
			<DropdownMenuContent>
				{"views" in menu ? (
					menu.views.map((view) => (
						<DropdownMenuCheckboxItem
							key={view.label}
							checked={view.active}
							closeOnClick
							onCheckedChange={view.onSelect}
						>
							{view.label}
						</DropdownMenuCheckboxItem>
					))
				) : (
					<DropdownMenuItem onClick={menu.onSelect}>
						{menu.label}
					</DropdownMenuItem>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
