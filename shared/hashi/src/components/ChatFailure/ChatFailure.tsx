import type { ReactNode } from "react";
import { XIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

/** A chat that stopped on an error (Paper Onboarding H5b): what went wrong, the error as the server said it, and the ways on */
export function ChatFailure({
	title,
	error,
	actions,
	className,
}: {
	title: string;
	error: string;
	actions: ReactNode;
	className?: string;
}) {
	return (
		<div
			data-slot="chat-failure"
			role="alert"
			className={cn(
				"bg-secondary border-border flex flex-col gap-2.5 rounded-lg border p-3",
				className
			)}
		>
			<p className="flex items-center gap-2 text-body font-medium text-foreground">
				<span className="flex size-3 shrink-0 items-center justify-center rounded-full bg-destructive">
					<XIcon
						size={8}
						strokeWidth={3.5}
						className="text-destructive-foreground"
						aria-hidden
					/>
				</span>
				{title}
			</p>
			<p className="ml-5 font-mono text-label text-muted-foreground-text">
				{error}
			</p>
			<div className="ml-5 flex gap-2">{actions}</div>
		</div>
	);
}
