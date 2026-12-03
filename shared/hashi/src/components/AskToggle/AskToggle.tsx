import { Orb, type OrbHue } from "@zenml/hashi/components/Orb";
import { cn } from "@zenml/hashi/lib/utils";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import type { ComponentProps } from "react";

type AskToggleOwnProps = {
	hue: OrbHue;
	open: boolean;
	onToggle(): void;
	showLabel?: string;
	hideLabel?: string;
	/** The shortcut its tooltip shows; null where the app binds none */
	shortcut?: { keys: string; aria: string } | null;
	className?: string;
};

export type AskToggleProps = AskToggleOwnProps &
	Omit<ComponentProps<"button">, keyof AskToggleOwnProps | "children">;

/** The header's orb button that shows and hides Ask (⌘J by default). It has no pressed look; only its label flips. */
export function AskToggle({
	hue,
	open,
	onToggle,
	showLabel = "Show Ask",
	hideLabel = "Hide Ask",
	shortcut = { keys: "⌘J", aria: "Meta+J" },
	className,
	...props
}: AskToggleProps) {
	return (
		<IconButton
			{...props}
			type="button"
			data-ask-toggle
			data-orb-host
			variant="ghost"
			size="icon-sm"
			label={open ? hideLabel : showLabel}
			keys={shortcut?.keys}
			tooltipSide="bottom"
			aria-keyshortcuts={shortcut?.aria}
			onClick={onToggle}
			icon={<Orb hue={hue} size={18} />}
			className={cn("hover:bg-accent", className)}
		/>
	);
}
