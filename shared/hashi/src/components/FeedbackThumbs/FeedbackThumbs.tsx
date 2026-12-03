import { ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";

export type FeedbackRating = "up" | "down";

export interface FeedbackThumbsProps {
	rating: FeedbackRating | null;
	/** The new rating; null takes the current one back */
	onRate: (rating: FeedbackRating | null) => void;
	labels: { group: string; up: string; down: string; undo: string };
	className?: string;
}

/** A thumbs up and down pair. The pressed thumb holds the pressed look; pressing it again removes the rating. */
export function FeedbackThumbs({
	rating,
	onRate,
	labels,
	className,
}: FeedbackThumbsProps) {
	const thumbs = [
		{ value: "up", label: labels.up, Icon: ThumbsUpIcon },
		{ value: "down", label: labels.down, Icon: ThumbsDownIcon },
	] as const;
	return (
		<div
			data-slot="feedback-thumbs"
			role="group"
			aria-label={labels.group}
			className={cn("flex", className)}
		>
			{thumbs.map(({ value, label, Icon }) => {
				const pressed = rating === value;
				return (
					<Tooltip key={value}>
						<TooltipTrigger
							render={
								<Button
									variant="ghost"
									size="icon-xs"
									aria-label={label}
									aria-pressed={pressed}
									onClick={() => onRate(pressed ? null : value)}
									className="hover:text-foreground"
								/>
							}
						>
							<Icon className="size-3.5" strokeWidth={2} aria-hidden />
						</TooltipTrigger>
						<TooltipContent side="top">
							{pressed ? labels.undo : label}
						</TooltipContent>
					</Tooltip>
				);
			})}
		</div>
	);
}
