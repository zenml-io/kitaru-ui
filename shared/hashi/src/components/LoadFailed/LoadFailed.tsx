import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";

import { Spinner } from "../Spinner/Spinner";

export interface LoadFailedProps {
	/** What didn't load, as a sentence */
	title: string;
	/** Why, when it's known */
	body?: string;
	labels: { retry: string };
	/** Loads again; the button spins until it settles */
	onRetry: () => Promise<unknown>;
	className?: string;
}

/** Stands in for a screen or section whose data didn't load: what failed, why, and Retry. */
export function LoadFailed({
	title,
	body,
	labels,
	onRetry,
	className,
}: LoadFailedProps) {
	const [pending, setPending] = useState(false);
	const retry = () => {
		setPending(true);
		void onRetry().finally(() => setPending(false));
	};
	return (
		<div
			data-slot="load-failed"
			role="alert"
			className={cn(
				"mx-auto flex max-w-90 flex-col items-center gap-1 py-16 text-center",
				className
			)}
		>
			<p className="text-body font-medium text-foreground">{title}</p>
			{body && (
				<p className="text-body text-pretty text-muted-foreground-text">
					{body}
				</p>
			)}
			<Button
				variant="outline"
				onClick={retry}
				disabled={pending}
				aria-busy={pending}
				className="mt-2"
			>
				{pending ? (
					<Spinner size={14} />
				) : (
					<RotateCcwIcon aria-hidden strokeWidth={2} />
				)}
				{labels.retry}
			</Button>
		</div>
	);
}
