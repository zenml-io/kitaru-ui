import type { ReactNode } from "react";
import {
	CircleAlertIcon,
	InfoIcon,
	TriangleAlertIcon,
	XIcon,
} from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";
import { IconButton } from "@zenml/hashi/primitives/icon-button";

const TONES = {
	info: {
		root: "bg-primary-wash border-primary-muted text-primary",
		message: "text-foreground",
		action: "text-primary-text",
		Icon: InfoIcon,
	},
	warning: {
		root: "bg-warning-muted border-warning-border text-warning-text",
		message: "",
		action: "text-inherit",
		Icon: TriangleAlertIcon,
	},
	error: {
		root: "bg-destructive-muted border-destructive-border text-destructive-text",
		message: "",
		action: "text-inherit",
		Icon: CircleAlertIcon,
	},
} as const;

export type AppBannerAction = { label: string; onClick?(): void };

export interface AppBannerProps {
	tone?: keyof typeof TONES;
	/** A bold lead-in before the message, e.g. "Upgrade failed" */
	title?: string;
	/** The message. One line; it truncates. */
	children: ReactNode;
	/** One action, or two side by side */
	action?: AppBannerAction | readonly [AppBannerAction, AppBannerAction];
	/** Shows the dismiss button when set. */
	onDismiss?(): void;
	className?: string;
}

/**
 * A 36px strip across the top of the app. It sits in flow above the page, so
 * the page moves down instead of being covered.
 */
export function AppBanner({
	tone = "info",
	title,
	children,
	action,
	onDismiss,
	className,
}: AppBannerProps) {
	const { root, message, action: actionTone, Icon } = TONES[tone];
	const actions =
		action === undefined ? [] : "label" in action ? [action] : action;

	return (
		<div
			role="status"
			data-slot="app-banner"
			data-tone={tone}
			className={cn(
				"flex h-9 shrink-0 items-center gap-2.5 border-b px-5",
				root,
				className
			)}
		>
			<Icon size={16} aria-hidden className="shrink-0" />
			<p className={cn("text-body min-w-0 grow truncate", message)}>
				{title ? <span className="mr-1.5 font-medium">{title}</span> : null}
				{children}
			</p>
			{actions.map((item) => (
				<Button
					key={item.label}
					type="button"
					variant="link"
					size="sm"
					onClick={item.onClick}
					className={cn(
						"text-body h-auto shrink-0 rounded-sm p-0 font-medium active:scale-100 has-[>svg]:px-0",
						actionTone
					)}
				>
					{item.label}
				</Button>
			))}
			{onDismiss ? (
				<IconButton
					icon={<XIcon size={14} />}
					label="Dismiss"
					variant="ghost"
					size="icon-sm"
					onClick={onDismiss}
					className="shrink-0"
				/>
			) : null}
		</div>
	);
}
