import * as React from "react";
import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export interface ProviderCardProps {
	/** A logo drawn at 28px. */
	icon: ReactNode;
	title: string;
	description: string;
	selected: boolean;
	onSelect: () => void;
	className?: string;
}

/** One choice in a row of cloud providers: logo, name and what it brings, with a radio mark. Put the cards in a `ProviderCardGroup`. */
export function ProviderCard({
	icon,
	title,
	description,
	selected,
	onSelect,
	className,
}: ProviderCardProps) {
	return (
		<button
			type="button"
			role="radio"
			aria-checked={selected}
			onClick={onSelect}
			data-slot="provider-card"
			className={cn(
				"focus-visible:outline-primary flex min-w-0 flex-col gap-3 rounded-lg border p-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2",
				selected
					? "bg-primary-muted border-primary"
					: "bg-card border-border hover:bg-secondary",
				className
			)}
		>
			<span className="flex items-center justify-between">
				<span aria-hidden className="flex [&_img]:size-7 [&_svg]:size-7">
					{icon}
				</span>
				<span
					aria-hidden
					className={cn(
						"size-4 shrink-0 rounded-full transition-[border-width] duration-150",
						selected ? "border-primary border-[5px]" : "border-input border"
					)}
				/>
			</span>
			<span className="flex flex-col gap-0.5">
				<span className="text-title font-medium text-foreground">{title}</span>
				<span className="text-label text-muted-foreground">{description}</span>
			</span>
		</button>
	);
}

export interface ProviderCardGroupProps {
	/** Names the group for assistive tech. */
	label: string;
	className?: string;
	children: ReactNode;
}

/**
 * The radio group around provider cards. Like any radio group it is one tab stop, on the picked card or the first,
 * and the arrow keys, Home and End move the pick.
 */
export function ProviderCardGroup({
	label,
	className,
	children,
}: ProviderCardGroupProps) {
	const group = React.useRef<HTMLDivElement>(null);
	const cards = () => [
		...(group.current?.querySelectorAll<HTMLButtonElement>(
			'[data-slot="provider-card"]'
		) ?? []),
	];
	React.useLayoutEffect(() => {
		const all = cards();
		const picked = all.findIndex(
			(card) => card.getAttribute("aria-checked") === "true"
		);
		all.forEach((card, index) => {
			card.tabIndex = index === (picked === -1 ? 0 : picked) ? 0 : -1;
		});
	});
	const onKeyDown = (event: React.KeyboardEvent) => {
		const all = cards();
		const at = all.indexOf(document.activeElement as HTMLButtonElement);
		if (at === -1) return;
		const to =
			event.key === "ArrowRight" || event.key === "ArrowDown"
				? (at + 1) % all.length
				: event.key === "ArrowLeft" || event.key === "ArrowUp"
					? (at - 1 + all.length) % all.length
					: event.key === "Home"
						? 0
						: event.key === "End"
							? all.length - 1
							: null;
		if (to === null) return;
		event.preventDefault();
		all[to]?.focus();
		all[to]?.click();
	};
	return (
		<div
			ref={group}
			role="radiogroup"
			aria-label={label}
			onKeyDown={onKeyDown}
			data-slot="provider-card-group"
			className={className}
		>
			{children}
		</div>
	);
}
