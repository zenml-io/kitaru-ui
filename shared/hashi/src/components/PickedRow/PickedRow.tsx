import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";

export interface PickedRowProps {
	/** A 16px icon. */
	icon: ReactNode;
	label: string;
	value: string;
	onChange?: () => void;
	changeLabel?: string;
	className?: string;
}

/** The option chosen on an earlier step, shown at the top of the next one. */
export function PickedRow({
	icon,
	label,
	value,
	onChange,
	changeLabel = "Change",
	className,
}: PickedRowProps) {
	return (
		<div
			data-slot="picked-row"
			className={cn(
				"bg-secondary border-border flex h-10 items-center gap-2.5 rounded-lg border px-3",
				className
			)}
		>
			<span
				aria-hidden
				className="flex shrink-0 items-center text-tertiary-foreground [&_svg]:size-4"
			>
				{icon}
			</span>
			<span className="text-body text-foreground">{label}</span>
			<span aria-hidden className="text-body text-faint-foreground">
				·
			</span>
			<span className="min-w-0 grow truncate font-mono text-body text-foreground">
				{value}
			</span>
			<Button
				type="button"
				variant="link"
				onClick={onChange}
				className="h-auto rounded-sm p-0 text-body text-primary active:scale-100 has-[>svg]:px-0"
			>
				{changeLabel}
			</Button>
		</div>
	);
}
