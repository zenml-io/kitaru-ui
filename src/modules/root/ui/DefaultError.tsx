import { Button } from "@zenml/hashi/primitives/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@zenml/hashi/primitives/empty";
import { ErrorSupportActions } from "@zenml/shared-kitaru/ui/ErrorSupportActions";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { AlertCircle, RefreshCcw } from "lucide-react";

export function DefaultErrorPage({ error, reset }: ErrorComponentProps) {
	const message = error instanceof Error ? error.message : "";
	return (
		<Empty>
			<EmptyHeader className="max-w-md">
				<EmptyMedia
					variant="icon"
					className="size-14 rounded-full bg-destructive/10 text-destructive ring-1 ring-destructive/20"
				>
					<AlertCircle className="size-7" />
				</EmptyMedia>
				<EmptyTitle>Something went wrong</EmptyTitle>
				<EmptyDescription>
					An unexpected error occurred while processing your request. Try again,
					and tell us about it if it keeps happening.
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<div className="w-full max-w-lg rounded-lg border border-border bg-muted/30 px-5 py-4 text-left font-mono text-xs text-pretty text-muted-foreground">
					{message}
				</div>
				<Button onClick={reset}>
					<RefreshCcw className="size-4" />
					Try again
				</Button>
				<ErrorSupportActions details={message} />
			</EmptyContent>
		</Empty>
	);
}
