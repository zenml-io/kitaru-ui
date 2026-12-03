import * as React from "react";

import {
	useElapsedTime,
	type ElapsedTimeOptions,
} from "@zenml/hashi/hooks/use-elapsed-time";
import { secondsToTimeString } from "@zenml/hashi/lib/format";
import { cn } from "@zenml/hashi/lib/utils";

export type ElapsedTimeProps = Omit<React.ComponentProps<"span">, "children"> &
	ElapsedTimeOptions;

/**
 * Running time since `start` ("1min 5s"), updated once a second. It changes
 * in place with no roll, as the prototype's DAG nodes do.
 */
export function ElapsedTime({
	start,
	end,
	now,
	className,
	...props
}: ElapsedTimeProps) {
	const elapsed = useElapsedTime({ start, end, now });
	return (
		<span
			data-slot="elapsed-time"
			className={cn("tabular-nums", className)}
			{...props}
		>
			{secondsToTimeString(elapsed)}
		</span>
	);
}
