import type { ComponentProps, ReactNode } from "react";
import { ChevronLeftIcon, XIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { IconButton } from "@zenml/hashi/primitives/icon-button";

/**
 * `panel`: the Ask panel's 56px head (9.S6), orb and title, X close.
 * `tabs`: the sandbox panel's 56px head (P9), tabs in place of a title, X close.
 * `slot`: the shared slot's tab row (9.S4), like `tabs` but drawing the slot's left edge.
 * `details`: the run's All details head (9.A12), 56px, X close without motion.
 * `form`: the form panel's head (9.S4), title over a subtitle, grows with them.
 * `step`: the ZenML step drawer's head (9.6), a 44px row with its border, like the `PageTabs` bar beside it, and a 40px tabs row under it.
 * `run`: the run drawer's 52px head (8.2), a label and the X close, no border.
 * `drawer`: the chat step and session drawers' head (2.4a), a position row with the X close, then the title.
 *
 * Every close is the same X, with Esc on its tooltip, so one drawer reads like the next.
 */
export type PanelHeaderVariant =
	| "panel"
	| "tabs"
	| "slot"
	| "details"
	| "form"
	| "step"
	| "run"
	| "drawer";

type Frame = {
	/** Set when the head has two rows; the header becomes a column and `row` the first row */
	wrap?: string;
	row: string;
	/** Where the tabs go: in the row before the spacer, or in a row of their own */
	tabsRow?: string;
	/** A column around the title, for a meta line above or a subtitle below. `below` puts it in its own row */
	titleBlock?: string;
	titleBelow?: boolean;
	title: string;
	close: string;
	closeIcon: number;
	/** Holds the actions and the close in one cluster, closer than the row's gap */
	actionsGroup?: string;
};

// The ZenML heads keep their ported close: no press, a bare hover and the ring flush with the button.
// Important offset beats the unlayered Kaizen focus rule without changing other buttons.
const zenClose =
	"transition-none active:scale-100 hover:bg-accent focus-visible:outline-offset-0!";

const frames: Record<PanelHeaderVariant, Frame> = {
	panel: {
		row: "flex h-14 shrink-0 items-center gap-2 border-b border-muted pr-3 pl-4",
		title: "min-w-0 flex-1 truncate text-body font-medium text-foreground",
		close: "",
		closeIcon: 14,
	},
	tabs: {
		row: "flex h-14 shrink-0 items-stretch gap-1 border-b border-border bg-card pr-3 pl-2",
		title: "",
		close: "my-auto",
		closeIcon: 14,
	},
	slot: {
		row: "flex h-14 shrink-0 items-stretch gap-1 border-b border-l border-muted border-l-border bg-card px-2",
		title: "",
		close: "my-auto",
		closeIcon: 14,
	},
	details: {
		row: "flex h-14 shrink-0 items-center gap-2 border-b border-border px-4",
		title: "min-w-0 flex-1 truncate text-body font-semibold text-foreground",
		close: cn("text-tertiary-foreground", zenClose),
		closeIcon: 16,
	},
	form: {
		row: "border-divider flex min-h-13 shrink-0 items-start gap-2 border-b px-4 py-3",
		titleBlock: "flex min-w-0 flex-1 flex-col gap-0.5",
		title: "text-title text-foreground font-medium",
		close: "",
		closeIcon: 14,
		actionsGroup: "flex shrink-0 items-center gap-1",
	},
	step: {
		wrap: "border-b border-border",
		// 43px plus the header's border meets the page's 44px tab bar in one line
		row: "flex h-[calc(--spacing(11)-1px)] items-center gap-2 pr-3 pl-4",
		tabsRow: "flex h-10 items-end px-4",
		title:
			"min-w-0 flex-1 truncate font-mono text-body font-medium text-foreground",
		close: cn("text-keycap", zenClose),
		closeIcon: 14,
	},
	run: {
		row: "flex h-13 shrink-0 items-center gap-3 pr-4 pl-5",
		title: "",
		close: cn("text-keycap", zenClose),
		closeIcon: 14,
	},
	drawer: {
		wrap: "",
		row: "flex items-center gap-2.5 px-5 pb-3.5 pt-4.5",
		titleBlock: "flex flex-col gap-0.5 px-5 pb-3.5",
		titleBelow: true,
		title: "text-body font-semibold text-foreground",
		close: cn("text-keycap", zenClose),
		closeIcon: 14,
	},
};

interface PanelHeaderOwnProps {
	variant: PanelHeaderVariant;
	/** The heading. Without one the leading content and tabs take the row and a spacer pushes the actions right */
	title?: ReactNode;
	/** A line above the title, e.g. the session's date (`drawer`) */
	meta?: string;
	/** A line under the title. `form` and `drawer` give it room to wrap; in the other heads it truncates beside the title's column */
	subtitle?: string;
	/** Before the title: an orb, a status mark, the drawer's position or the run drawer's label */
	leading?: ReactNode;
	/** Between the title and the close: a stepper, a link, the step's buttons */
	actions?: ReactNode;
	/** A `TabList`; `tabs` and `slot` show it in the row, `step` in a row of its own */
	tabs?: ReactNode;
	closeLabel?: string;
	/** A back chevron before the title, for a viewer opened from a list in the same panel */
	onBack?: () => void;
	backLabel?: string;
	/** Without a handler the head draws no close, e.g. the shared slot while a drawer carries its own */
	onClose?: () => void;
	className?: string;
}

export type PanelHeaderProps = PanelHeaderOwnProps &
	Omit<ComponentProps<"header">, keyof PanelHeaderOwnProps | "children">;

/** Drawer and side-panel headings with shared close controls. */
export function PanelHeader({
	variant,
	title,
	meta,
	subtitle,
	leading,
	actions,
	tabs,
	closeLabel = "Close",
	onClose,
	onBack,
	backLabel = "Back",
	className,
	...props
}: PanelHeaderProps) {
	const frame = frames[variant];
	const back = onBack && (
		<IconButton
			type="button"
			variant="ghost"
			size="icon-sm"
			label={backLabel}
			tooltipSide="bottom"
			icon={<ChevronLeftIcon size={16} className="size-4" />}
			onClick={onBack}
			className="text-tertiary-foreground"
		/>
	);
	// A one-row head stacks a subtitle under the title in a column of its own
	const block =
		frame.titleBlock ??
		(subtitle || meta ? "flex min-w-0 flex-1 flex-col" : undefined);
	const heading =
		title !== undefined &&
		(block ? (
			<div className={block}>
				{meta && <p className="text-label text-secondary-foreground">{meta}</p>}
				<h2 className={frame.title}>{title}</h2>
				{subtitle && (
					<p
						className={cn(
							"text-label text-tertiary-foreground",
							!frame.titleBlock && "truncate"
						)}
					>
						{subtitle}
					</p>
				)}
			</div>
		) : (
			<h2 className={frame.title}>{title}</h2>
		));
	const close = onClose && (
		<IconButton
			type="button"
			variant="ghost"
			size="icon-sm"
			label={closeLabel}
			keys="Esc"
			tooltipSide="bottom"
			icon={
				<XIcon
					size={frame.closeIcon}
					className={frame.closeIcon === 16 ? "size-4" : "size-3.5"}
				/>
			}
			onClick={onClose}
			className={frame.close || undefined}
		/>
	);
	const row = (
		<>
			{/* In a narrow panel the tabs scroll and the actions keep their place */}
			{!frame.tabsRow && tabs && (
				<div className="flex min-w-0 shrink [scrollbar-width:none] overflow-x-auto">
					{tabs}
				</div>
			)}
			{back}
			{leading}
			{!frame.titleBelow && heading}
			{(!heading || frame.titleBelow) && <span className="flex-1" />}
			{actions && frame.actionsGroup ? (
				<span className={frame.actionsGroup}>
					{actions}
					{close}
				</span>
			) : (
				<>
					{actions}
					{close && <span className="flex shrink-0">{close}</span>}
				</>
			)}
		</>
	);
	if (frame.wrap === undefined)
		return (
			<header
				{...props}
				data-slot="panel-header"
				data-variant={variant}
				className={cn(frame.row, back && "pl-2.5", className)}
			>
				{row}
			</header>
		);
	return (
		<header
			{...props}
			data-slot="panel-header"
			data-variant={variant}
			className={cn("flex shrink-0 flex-col", frame.wrap, className)}
		>
			<div className={frame.row}>{row}</div>
			{frame.tabsRow && tabs && <div className={frame.tabsRow}>{tabs}</div>}
			{frame.titleBelow && heading}
		</header>
	);
}
