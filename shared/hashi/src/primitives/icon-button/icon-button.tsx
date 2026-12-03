import * as React from "react";
import { useRender } from "@base-ui/react/use-render";

import { Button } from "@zenml/hashi/primitives/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";

type ButtonProps = React.ComponentProps<typeof Button>;

interface IconButtonProps extends Omit<
	React.ComponentProps<"button">,
	"children"
> {
	icon: React.ReactNode;
	label: string;
	variant?: ButtonProps["variant"];
	size?: ButtonProps["size"];
	tooltipSide?: "top" | "bottom" | "left" | "right";
	/** Gap between the button and its tooltip, in px. */
	tooltipSideOffset?: number;
	/** The shortcut shown as keycaps in the tooltip. */
	keys?: string | readonly string[];
	render?: useRender.ComponentProps<"button">["render"];
}

function IconButton({
	icon,
	label,
	variant = "ghost",
	size = "icon-sm",
	tooltipSide = "bottom",
	tooltipSideOffset,
	keys,
	render,
	...rest
}: IconButtonProps) {
	return (
		<Tooltip>
			{/* The trigger's own data-slot would replace the button's, and the
			    secondary fill in globals.css is keyed on data-slot="button". */}
			<TooltipTrigger
				data-slot="button"
				render={
					<Button
						render={render}
						variant={variant}
						size={size}
						aria-label={label}
						{...rest}
					/>
				}
			>
				{icon}
			</TooltipTrigger>
			<TooltipContent
				side={tooltipSide}
				{...(tooltipSideOffset !== undefined && {
					sideOffset: tooltipSideOffset,
				})}
				{...(keys !== undefined && { keys })}
			>
				{label}
			</TooltipContent>
		</Tooltip>
	);
}

export { IconButton };
export type { IconButtonProps };
