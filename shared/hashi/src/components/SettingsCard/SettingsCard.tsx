import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export interface SettingsCardProps {
	children: ReactNode;
	className?: string;
}

/** A bordered card of settings rows, split by hairlines. */
export function SettingsCard({ children, className }: SettingsCardProps) {
	return (
		<section
			data-slot="settings-card"
			className={cn(
				"bg-card text-card-foreground border-border overflow-clip rounded-lg border",
				className
			)}
		>
			{children}
		</section>
	);
}

export interface SettingsRowProps {
	label: string;
	/** Ties the label to the control's `id`. */
	htmlFor?: string;
	description?: ReactNode;
	/** A 48px leading tile, such as a logo. */
	media?: ReactNode;
	/** The control. Sits right of a 160px label column, or at the far right with `media`. */
	children: ReactNode;
	className?: string;
}

export function SettingsRow({
	label,
	htmlFor,
	description,
	media,
	children,
	className,
}: SettingsRowProps) {
	const Label = htmlFor ? "label" : "div";

	return (
		<div
			data-slot="settings-row"
			className={cn(
				"border-muted flex items-center gap-4 border-b p-5 last:border-b-0",
				className
			)}
		>
			{media ? <div className="size-12 shrink-0">{media}</div> : null}
			<div
				className={cn(
					"flex flex-col",
					media ? "min-w-0 grow" : "w-40 shrink-0"
				)}
			>
				<Label
					{...(htmlFor && { htmlFor })}
					className="text-body text-foreground"
				>
					{label}
				</Label>
				{description ? (
					<p className="text-label text-muted-foreground">{description}</p>
				) : null}
			</div>
			<div
				className={cn(
					"flex items-center gap-3",
					media ? "shrink-0" : "min-w-0 grow"
				)}
			>
				{children}
			</div>
		</div>
	);
}
