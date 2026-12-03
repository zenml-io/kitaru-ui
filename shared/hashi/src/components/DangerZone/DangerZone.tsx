import { useId, type ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";

export interface DangerZoneProps {
	description: ReactNode;
	actionLabel: string;
	onAction?(): void;
	caption?: string;
	className?: string;
}

/**
 * The destructive action of a settings page. The button is an outline; the
 * filled destructive button belongs to the confirm that follows.
 */
export function DangerZone({
	description,
	actionLabel,
	onAction,
	caption = "Danger zone",
	className,
}: DangerZoneProps) {
	const captionId = useId();

	return (
		<section
			data-slot="danger-zone"
			aria-labelledby={captionId}
			className={cn("flex flex-col gap-2", className)}
		>
			<p
				id={captionId}
				className="text-label font-medium text-destructive-text"
			>
				{caption}
			</p>
			<div className="flex items-center gap-3 rounded-lg border border-destructive-border bg-card p-5">
				<p className="grow text-body text-foreground">{description}</p>
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={onAction}
					className="shrink-0 border-destructive-border text-destructive-text hover:text-destructive-text"
				>
					{actionLabel}
				</Button>
			</div>
		</section>
	);
}
