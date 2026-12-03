import { cn } from "@zenml/hashi/lib/utils";

export interface ScreenStillProps {
	src: string;
	/** What the screenshot shows; also its alt text */
	label: string;
	/** When it was taken, already formatted, e.g. "09:04" */
	time: string;
	/** Makes the still a button, e.g. to open it in the viewer */
	onOpen?: () => void;
	className?: string;
}

/** A screenshot the agent took, at 16:10 with its caption under it (Paper 07 B4) */
export function ScreenStill({
	src,
	label,
	time,
	onOpen,
	className,
}: ScreenStillProps) {
	const image = (
		<img
			src={src}
			alt={label}
			className="aspect-[16/10] w-full rounded-lg border border-border bg-muted object-cover object-top"
		/>
	);
	return (
		<figure
			data-slot="screen-still"
			className={cn("flex flex-col gap-2", className)}
		>
			{onOpen ? (
				<button
					type="button"
					onClick={onOpen}
					className="cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
				>
					{image}
				</button>
			) : (
				image
			)}
			<figcaption className="text-label text-muted-foreground">
				{label} · {time}
			</figcaption>
		</figure>
	);
}
