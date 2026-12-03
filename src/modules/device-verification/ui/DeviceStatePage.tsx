import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@zenml/hashi/lib/utils";

type Props = {
	title: string;
	body: string;
	tone?: "neutral" | "error";
	/** An action under the message, such as Try again */
	children?: ReactNode;
};

const toneStyles = {
	neutral: "bg-muted text-muted-foreground",
	error: "bg-destructive-muted text-destructive-text",
} as const;

/** What stands in for the device login when it can't go ahead: a bad link, or a failed load. */
export function DeviceStatePage({
	title,
	body,
	tone = "neutral",
	children,
}: Props) {
	return (
		<div className="flex flex-col items-center gap-6 text-center">
			<div className={cn("rounded-full p-3", toneStyles[tone])}>
				<CircleAlert aria-hidden className="size-6" />
			</div>
			<div className="flex flex-col items-center gap-1">
				<h1 className="text-h20 text-balance text-foreground">{title}</h1>
				<p className="text-body text-pretty text-muted-foreground-text">
					{body}
				</p>
			</div>
			{children}
		</div>
	);
}
