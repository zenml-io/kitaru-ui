import type { ComponentProps, ReactNode } from "react";

import { PanelHeader } from "@zenml/hashi/components/PanelHeader";
import { cn } from "@zenml/hashi/lib/utils";

interface FormPanelOwnProps {
	title: string;
	subtitle?: string;
	closeLabel: string;
	onClose(): void;
	/** Sits in the header before the close, e.g. a more-actions menu. */
	actions?: ReactNode;
	onSubmit(): void;
	/** Sits at the footer's start, beside the buttons. */
	note?: ReactNode;
	footer: ReactNode;
	children: ReactNode;
	className?: string;
}

export type FormPanelProps = FormPanelOwnProps &
	Omit<ComponentProps<"form">, keyof FormPanelOwnProps | "children">;

/** A form with a fixed header and footer surrounding a scrolling body. */
export function FormPanel({
	title,
	subtitle,
	closeLabel,
	onClose,
	actions,
	onSubmit,
	note,
	footer,
	children,
	className,
	...props
}: FormPanelProps) {
	return (
		<form
			{...props}
			data-slot="form-panel"
			aria-label={title}
			onSubmit={(event) => {
				event.preventDefault();
				onSubmit();
			}}
			className={cn(
				"border-border bg-card flex min-h-0 min-w-0 flex-1 flex-col border-l max-sm:border-l-0",
				className
			)}
		>
			<PanelHeader
				variant="form"
				title={title}
				subtitle={subtitle}
				closeLabel={closeLabel}
				onClose={onClose}
				actions={actions}
			/>
			<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
				{children}
			</div>
			<footer className="flex shrink-0 justify-end gap-2 border-t border-divider px-4 py-3">
				{note && <div className="flex grow items-center gap-1.5">{note}</div>}
				{footer}
			</footer>
		</form>
	);
}
