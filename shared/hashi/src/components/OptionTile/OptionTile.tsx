import type { ComponentProps, ReactNode } from "react";
import { Maximize2Icon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

export interface OptionTileProps extends Omit<
	ComponentProps<"button">,
	"children" | "type"
> {
	/** A 16px icon or mark. */
	icon: ReactNode;
	label: string;
	/** The chosen option of a group; the others stay plain. */
	selected?: boolean;
	/** The option leaves this panel for a full-screen flow. */
	opensFullScreen?: boolean;
}

/** One way to start a flow: a full-width row, sage while chosen and accented on hover otherwise, with an expand mark when it opens full screen. */
export function OptionTile({
	icon,
	label,
	selected = false,
	opensFullScreen = false,
	className,
	...props
}: OptionTileProps) {
	return (
		<button
			{...props}
			type="button"
			data-slot="option-tile"
			aria-pressed={selected}
			className={cn(
				"text-body flex h-10 w-full items-center gap-2 rounded-lg border px-3 text-left transition-colors duration-150",
				"focus-visible:outline-primary focus-visible:outline-2 focus-visible:outline-offset-2",
				selected
					? "bg-primary-muted border-primary text-primary-text font-semibold"
					: "border-border text-foreground hover:bg-accent bg-transparent",
				className
			)}
		>
			<span
				aria-hidden
				className="flex shrink-0 items-center text-keycap [&_svg]:size-4"
			>
				{icon}
			</span>
			<span className="min-w-0 grow truncate">{label}</span>
			{opensFullScreen && (
				<Maximize2Icon
					aria-hidden
					className="size-3.5 shrink-0 text-tertiary-foreground"
				/>
			)}
		</button>
	);
}
