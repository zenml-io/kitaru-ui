import type { ReactNode } from "react";

/**
 * Stands in for a detail screen whose resource doesn't exist. `back` is the
 * host's link to the resource's list.
 */
export function DetailNotFound({
	resource,
	back,
}: {
	/** The resource, as a noun: "pipeline", "run" */
	resource: string;
	back: ReactNode;
}) {
	return (
		<div
			role="alert"
			className="mx-auto flex max-w-90 flex-col items-center gap-1 py-16 text-center"
		>
			<p className="text-body font-medium text-foreground">
				{resource.charAt(0).toUpperCase() + resource.slice(1)} not found
			</p>
			<p className="text-body text-pretty text-muted-foreground-text">
				The {resource} you&apos;re looking for doesn&apos;t exist, or you
				don&apos;t have access to it.
			</p>
			<div className="mt-2">{back}</div>
		</div>
	);
}
