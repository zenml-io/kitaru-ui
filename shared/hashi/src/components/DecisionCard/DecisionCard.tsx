import type { ComponentProps, ReactNode } from "react";
import {
	BotIcon,
	CheckIcon,
	CircleSlashIcon,
	MessageCircleQuestionMarkIcon,
	ShieldQuestionMarkIcon,
	XIcon,
	type LucideIcon,
} from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

export type DecisionCardTone =
	| "neutral"
	| "success"
	| "destructive"
	| "inactive";
export type DecisionCardKind = "question" | "approval" | "bot-update";

const cardTones = {
	neutral: "border-border",
	success: "border-success-border",
	destructive: "border-destructive-border",
	inactive: "border-divider",
} satisfies Record<DecisionCardTone, string>;

type DecisionCardOwnProps = {
	/** The settled outcome colors the border; `inactive` quiets a card that can no longer be answered */
	tone?: DecisionCardTone;
	/** The narrow chat column: 16px gutters, and the footer's buttons share its width */
	compact?: boolean;
};

/**
 * The shell every decision shares: open, closed and answered. Build it from
 * a header, heads, a ChoiceList or a PropertyList body, and a footer.
 */
export function DecisionCard({
	tone = "neutral",
	compact,
	className,
	...props
}: DecisionCardOwnProps &
	Omit<ComponentProps<"div">, keyof DecisionCardOwnProps>) {
	return (
		<div
			{...props}
			data-slot="decision-card"
			data-tone={tone}
			data-compact={compact ? "" : undefined}
			className={cn(
				"group/decision bg-card flex flex-col overflow-hidden rounded-lg border",
				cardTones[tone],
				className
			)}
		/>
	);
}

const kinds = {
	question: { Icon: MessageCircleQuestionMarkIcon, color: "text-info-text" },
	approval: { Icon: ShieldQuestionMarkIcon, color: "text-warning-text" },
	"bot-update": { Icon: BotIcon, color: "text-primary-text" },
} satisfies Record<DecisionCardKind, { Icon: LucideIcon; color: string }>;

/** The open card's title row. The caller passes the title; the kind picks the icon and color. */
export function DecisionCardHeader({
	kind,
	className,
	children,
	...props
}: {
	kind: DecisionCardKind;
	children: ReactNode;
} & Omit<ComponentProps<"div">, "children">) {
	const { Icon, color } = kinds[kind];
	return (
		<div
			{...props}
			data-slot="decision-card-header"
			data-kind={kind}
			className={cn(
				"bg-card border-divider flex items-center gap-1.5 border-b px-5 py-2.5 group-data-[compact]/decision:px-4",
				color,
				className
			)}
		>
			<Icon
				aria-hidden
				strokeWidth={2}
				className="size-4.5 shrink-0 opacity-80"
			/>
			<span className="text-body font-semibold">{children}</span>
		</div>
	);
}

/** A question inside the card. Several questions each sit in a section; later ones are divided from the one above. */
export function DecisionCardSection({
	className,
	...props
}: ComponentProps<"div">) {
	return (
		<div
			{...props}
			data-slot="decision-card-section"
			className={cn(
				"[[data-slot=decision-card-section]+&]:border-divider [[data-slot=decision-card-section]+&]:border-t",
				className
			)}
		/>
	);
}

/** The question text. Pass `id` to label the ChoiceList that answers it. */
export function DecisionCardHead({
	className,
	...props
}: ComponentProps<"div">) {
	return (
		<div
			{...props}
			data-slot="decision-card-head"
			className={cn(
				"text-title text-foreground group-data-[tone=inactive]/decision:text-inactive-text min-w-0 px-5 pt-4 pb-3 text-pretty wrap-anywhere group-data-[compact]/decision:px-4",
				className
			)}
		/>
	);
}

/** The facts under an approval or Bot update question. Put a `PropertyList variant="profile"` in it. */
export function DecisionCardBody({
	className,
	...props
}: ComponentProps<"div">) {
	return (
		<div
			{...props}
			data-slot="decision-card-body"
			className={cn(
				"px-5 pt-1 pb-4 group-data-[compact]/decision:px-4",
				className
			)}
		/>
	);
}

/** An answered question beside what was decided: its text at the left, its status at the right, or below when both do not fit. */
export function DecisionCardAnswer({
	question,
	className,
	children,
	...props
}: {
	question: ReactNode;
	/** The status */
	children?: ReactNode;
} & Omit<ComponentProps<"div">, "children">) {
	return (
		<div
			{...props}
			data-slot="decision-card-answer"
			className={cn(
				"border-divider flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 pr-3 pl-5 not-first:border-t",
				className
			)}
		>
			<div className="min-w-0 grow basis-60 text-title text-pretty wrap-anywhere text-foreground">
				{question}
			</div>
			{children}
		</div>
	);
}

const footerTones = {
	neutral: "bg-secondary border-divider",
	success: "bg-success-muted border-success-border",
	destructive: "bg-destructive-muted border-destructive-border",
	inactive: "bg-card border-divider",
} satisfies Record<DecisionCardTone, string>;

type FooterOwnProps = {
	/** Matches the card's outcome; the open footer is neutral */
	tone?: DecisionCardTone;
	/** Quiet text at the left, such as why the buttons are not ready yet */
	hint?: ReactNode;
};

/** Buttons and statuses, right-aligned. A settled decision's statuses sit here, tinted to match. */
export function DecisionCardFooter({
	tone = "neutral",
	hint,
	className,
	children,
	...props
}: FooterOwnProps & ComponentProps<"div">) {
	return (
		<div
			{...props}
			data-slot="decision-card-footer"
			data-tone={tone}
			className={cn(
				"flex flex-wrap items-center justify-end gap-2 border-t px-3 py-2.5 group-data-[compact]/decision:[&>*]:flex-1",
				footerTones[tone],
				hint != null && "justify-between pl-5",
				className
			)}
		>
			{hint != null ? (
				<span className="text-label text-muted-foreground-text">{hint}</span>
			) : null}
			{children}
		</div>
	);
}

const statusTones = {
	success: "text-success-text",
	destructive: "text-destructive-text",
	inactive: "text-inactive-text",
} as const;

const statusIcons = {
	success: CheckIcon,
	destructive: XIcon,
	inactive: CircleSlashIcon,
} satisfies Record<keyof typeof statusTones, LucideIcon>;

/** What was decided: an icon and a short line in the outcome's color. */
export function DecisionCardStatus({
	tone,
	icon,
	className,
	children,
	...props
}: {
	tone: keyof typeof statusTones;
	/** Defaults to a check for success, a cross for destructive and a slashed circle for inactive */
	icon?: LucideIcon;
	children: ReactNode;
} & Omit<ComponentProps<"span">, "children">) {
	const Icon = icon ?? statusIcons[tone];
	return (
		<span
			{...props}
			data-slot="decision-card-status"
			data-tone={tone}
			className={cn(
				"text-body flex min-h-7 min-w-0 items-start gap-1.5 px-2.5 py-1 font-medium",
				statusTones[tone],
				className
			)}
		>
			{/* As tall as one line, so the icon sits beside the first */}
			<span aria-hidden className="flex h-lh shrink-0 items-center">
				<Icon
					strokeWidth={tone === "success" ? 2.5 : 2}
					className="size-3.5 shrink-0"
				/>
			</span>
			<span className="min-w-0 wrap-break-word">{children}</span>
		</span>
	);
}
