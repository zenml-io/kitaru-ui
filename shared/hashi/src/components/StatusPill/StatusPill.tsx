import type { ComponentProps } from "react";

import {
	MotionLabel,
	type MotionLabelProps,
} from "@zenml/hashi/components/MotionLabel";
import {
	StatusMark,
	type StatusMarkStatus,
} from "@zenml/hashi/components/StatusMark";
import { cn } from "@zenml/hashi/lib/utils";
import { Badge } from "@zenml/hashi/primitives/badge";
import { ColorDot } from "@zenml/hashi/primitives/color-dot";

type ChatOwnProps = {
	variant?: "chat";
	label: string;
	tone: "neutral" | "attention" | "error";
	done?: boolean;
	className?: string;
};

type ExecutionOwnProps = {
	variant: "execution";
	status: StatusMarkStatus;
	label: string;
	className?: string;
};

type StageOwnProps = {
	variant: "stage";
	tone: "success" | "warning" | "off";
	label: string;
	className?: string;
};

type DotOwnProps = {
	variant: "dot";
	tone:
		| "active"
		| "running"
		| "stopped"
		| "success"
		| "info"
		| "warning"
		| "error";
	label: string;
	className?: string;
};

type BadgePassthrough<Own> = Omit<
	ComponentProps<"span">,
	keyof Own | "children"
>;

export type StatusPillProps =
	| (ChatOwnProps & Omit<MotionLabelProps, keyof ChatOwnProps>)
	| (ExecutionOwnProps & BadgePassthrough<ExecutionOwnProps>)
	| (StageOwnProps & BadgePassthrough<StageOwnProps>)
	| (DotOwnProps & BadgePassthrough<DotOwnProps>);

// The text twins of warning and destructive: the prototype's amber (#b07a1f) reads 3.2:1 on the muted ground, below
// the 4.5:1 floor, so attention uses its darker ink, as the stage pill does
const chatTones = {
	neutral: "text-secondary-foreground",
	attention: "text-warning-text",
	error: "text-destructive-text",
};

// Each dot tone's badge fill and dot colour, from the status tokens
const dotTones = {
	active: { variant: "success", dot: "bg-success" },
	running: { variant: "success", dot: "bg-primary" },
	stopped: { variant: "neutral", dot: "bg-faint-foreground" },
	success: { variant: "success", dot: "bg-success" },
	info: { variant: "info", dot: "bg-info" },
	warning: { variant: "warning", dot: "bg-warning" },
	error: { variant: "destructive", dot: "bg-destructive" },
} as const;

/** Chat, execution, stage and deployment statuses using Hashi's pill recipes. */
export function StatusPill(props: StatusPillProps) {
	if (props.variant === "execution") {
		const { variant: _variant, status, label, className, ...rest } = props;
		const variant =
			status === "completed"
				? "success"
				: status === "failed"
					? "destructive"
					: "secondary";
		return (
			<Badge
				{...rest}
				data-status-pill="execution"
				variant={variant}
				emphasis={variant === "secondary" ? undefined : "light"}
				className={cn("h-5.5 font-medium", className)}
			>
				<StatusMark status={status} size={12} />
				{label}
			</Badge>
		);
	}

	if (props.variant === "stage") {
		const { variant: _variant, tone, label, className, ...rest } = props;
		return (
			<Badge
				{...rest}
				data-status-pill="stage"
				variant={tone === "off" ? "neutral" : tone}
				emphasis="light"
				className={className}
			>
				{label}
			</Badge>
		);
	}

	if (props.variant === "dot") {
		const { variant: _variant, tone, label, className, ...rest } = props;
		return (
			<Badge
				{...rest}
				data-status-pill="dot"
				variant={dotTones[tone].variant}
				emphasis="light"
				className={cn(
					"gap-1.5 font-medium",
					tone === "active" && "bg-primary-wash h-5.5",
					className
				)}
			>
				<ColorDot
					aria-hidden
					shape="round"
					size="xs"
					className={dotTones[tone].dot}
				/>
				{label}
			</Badge>
		);
	}

	const { variant: _variant, tone, done, label, className, ...rest } = props;
	return (
		<MotionLabel
			{...rest}
			data-status-pill="chat"
			label={label}
			className={cn(
				"bg-muted text-label h-5.5 px-2 font-medium transition-colors duration-(--motion-feedback)",
				done ? "text-success-text" : chatTones[tone],
				className
			)}
		/>
	);
}
