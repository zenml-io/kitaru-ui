import { SearchIcon } from "lucide-react";

import { Keycap } from "@zenml/hashi/components/Keycap";
import { cn } from "@zenml/hashi/lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";

export type FindFieldProps = {
	label: string;
	onOpen(): void;
	className?: string;
};

/** A search launcher that collapses to its icon in narrow page containers. */
export function FindField({ label, onOpen, className }: FindFieldProps) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<button
						type="button"
						data-find-field
						aria-keyshortcuts="Meta+K"
						onClick={onOpen}
						className={cn(
							"border-border bg-card text-body text-tertiary-foreground hover:border-input hover:bg-footer focus-visible:outline-ring flex h-7 w-60 shrink-0 items-center gap-2 rounded-sm border pr-1 pl-2.5 text-left transition-[background-color,border-color,scale] duration-(--motion-feedback) ease-out focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] @max-3xl:w-7 @max-3xl:justify-center @max-3xl:px-0",
							className
						)}
					/>
				}
			>
				<SearchIcon
					size={14}
					className="shrink-0 text-tertiary-foreground"
					aria-hidden
				/>
				<span className="flex-1 truncate @max-3xl:sr-only">{label}</span>
				<Keycap variant="soft" className="@max-3xl:hidden">
					⌘K
				</Keycap>
			</TooltipTrigger>
			<TooltipContent side="bottom" keys="⌘K">
				{label}
			</TooltipContent>
		</Tooltip>
	);
}
