import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@zenml/hashi/primitives/button";

import { Spinner } from "../Spinner/Spinner";

export interface MessageFailureProps {
	/** Why the message didn't arrive */
	error: string;
	labels: { retry: string; discard: string };
	onRetry: () => Promise<unknown>;
	onDiscard: () => Promise<unknown>;
}

/** Under a message that wasn't delivered: why, then Retry and Discard. Each button waits on its promise. */
export function MessageFailure({
	error,
	labels,
	onRetry,
	onDiscard,
}: MessageFailureProps) {
	const [pending, setPending] = useState<"retry" | "discard" | null>(null);
	const run = (which: "retry" | "discard", action: () => Promise<unknown>) => {
		setPending(which);
		void action().finally(() => setPending(null));
	};
	return (
		<div
			data-slot="message-failure"
			className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 pr-1"
		>
			<p role="status" className="text-label text-destructive-text">
				{error}
			</p>
			<div className="flex gap-1">
				<Button
					variant="outline"
					size="xs"
					onClick={() => run("retry", onRetry)}
					disabled={pending !== null}
					aria-busy={pending === "retry"}
				>
					{pending === "retry" ? (
						<Spinner size={12} />
					) : (
						<RotateCcwIcon aria-hidden strokeWidth={2} />
					)}
					{labels.retry}
				</Button>
				<Button
					variant="ghost"
					size="xs"
					onClick={() => run("discard", onDiscard)}
					disabled={pending !== null}
					aria-busy={pending === "discard"}
				>
					{labels.discard}
				</Button>
			</div>
		</div>
	);
}
