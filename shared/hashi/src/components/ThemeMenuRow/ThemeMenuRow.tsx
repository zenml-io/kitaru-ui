"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { type LucideIcon, Monitor, Moon, Sun } from "lucide-react";

import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";

export type ThemeChoice = "light" | "dark" | "system";

const CHOICES = [
	{ value: "light", label: "Light", Icon: Sun },
	{ value: "dark", label: "Dark", Icon: Moon },
	{ value: "system", label: "System", Icon: Monitor },
] as const satisfies readonly {
	value: ThemeChoice;
	label: string;
	Icon: LucideIcon;
}[];

function isThemeChoice(value: unknown): value is ThemeChoice {
	return CHOICES.some((choice) => choice.value === value);
}

/**
 * The account menu's theme row: "Theme" and a segmented Light, Dark and System choice. Render it inside a
 * DropdownMenuContent; its choices are menu radio items, so arrow keys reach them and choosing one keeps the menu open.
 */
export function ThemeMenuRow({
	value,
	onValueChange,
}: {
	/** The stored choice; next-themes' `theme`, undefined until it is known */
	value: string | undefined;
	onValueChange(value: ThemeChoice): void;
}) {
	return (
		<div className="flex h-8 shrink-0 items-center gap-2 px-2 text-body text-foreground">
			<span className="min-w-0 flex-1 truncate">Theme</span>
			<MenuPrimitive.RadioGroup
				value={value}
				onValueChange={(next: unknown) => {
					if (isThemeChoice(next)) onValueChange(next);
				}}
				aria-label="Theme"
				className="flex gap-0.5 rounded-sm bg-muted p-0.5"
			>
				{CHOICES.map(({ value: choice, label, Icon }) => (
					<Tooltip key={choice}>
						<TooltipTrigger
							render={
								<MenuPrimitive.RadioItem
									value={choice}
									closeOnClick={false}
									aria-label={label}
									className="grid size-6 cursor-pointer place-items-center rounded-xs text-muted-foreground transition-colors duration-150 outline-none data-[checked]:bg-card data-[checked]:text-foreground data-[highlighted]:text-foreground not-data-[checked]:data-[highlighted]:bg-accent"
								/>
							}
						>
							<Icon aria-hidden="true" className="size-3.5" />
						</TooltipTrigger>
						<TooltipContent sideOffset={6}>{label}</TooltipContent>
					</Tooltip>
				))}
			</MenuPrimitive.RadioGroup>
		</div>
	);
}
