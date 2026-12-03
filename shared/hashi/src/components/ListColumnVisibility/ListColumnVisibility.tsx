import type { ComponentProps } from "react";
import { Columns3 } from "lucide-react";
import { Button } from "@zenml/hashi/primitives/button";
import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuCheckboxItem,
} from "@zenml/hashi/primitives/dropdown-menu";
import {
	Tooltip,
	TooltipTrigger,
	TooltipContent,
} from "@zenml/hashi/primitives/tooltip";

/** The prototype's toolbar control for a list's columns */
export function ListColumnsButton(props: ComponentProps<typeof Button>) {
	return (
		<Button
			variant="outline"
			size="sm"
			aria-label="Columns"
			className="h-7 px-2 transition-colors active:scale-100 has-[>svg]:px-2"
			{...props}
		>
			<Columns3 aria-hidden className="size-3.5" />
			<span className="@max-xl:hidden">Columns</span>
		</Button>
	);
}

export function ListColumnVisibility({
	columns,
	hidden,
	onToggleColumn,
}: {
	columns: readonly { key: string; label: string }[];
	hidden: ReadonlySet<string>;
	onToggleColumn(key: string, visible: boolean): void;
}) {
	return (
		<DropdownMenu>
			<Tooltip>
				<TooltipTrigger
					render={<DropdownMenuTrigger render={<ListColumnsButton />} />}
				/>
				<TooltipContent>Columns</TooltipContent>
			</Tooltip>
			<DropdownMenuContent align="end" className="w-64">
				{columns.map(({ key, label }) => (
					<DropdownMenuCheckboxItem
						key={key}
						checked={!hidden.has(key)}
						onCheckedChange={(visible) => onToggleColumn(key, visible)}
					>
						{label}
					</DropdownMenuCheckboxItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
