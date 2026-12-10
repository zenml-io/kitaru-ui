"use client";

import { useHotkey } from "@tanstack/react-hotkeys";
import { Command } from "cmdk";
import {
	ArrowLeftIcon,
	ArrowRightIcon,
	CornerDownLeftIcon,
	DeleteIcon,
	SearchIcon,
	XIcon,
} from "lucide-react";
import {
	useCallback,
	useState,
	type JSX,
	type KeyboardEvent,
	type ReactNode,
} from "react";

import { Keycap, Keys } from "@zenml/hashi/components/Keycap";
import { cn } from "@zenml/hashi/lib/utils";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@zenml/hashi/primitives/dialog";
import { Skeleton } from "@zenml/hashi/primitives/skeleton";

export type FindOrAskItem = {
	/** Unique across the whole list: it is cmdk's value */
	id: string;
	label: string;
	/** Leads the label in tertiary, with no gap added: a ZenML run's `#0042-` */
	prefix?: string;
	/** Follows the label after " · ", in tertiary (as the Kitaru rows do today) */
	description?: string;
	/** Right-aligned detail: a status, an owner, a time */
	meta?: string;
	metaTone?: "default" | "success" | "error";
	/** Shortcut keycaps at the row's end (Hashi `Keys`) */
	keys?: readonly string[];
	icon?: ReactNode;
	onSelect(): void;
};

export type FindOrAskGroup = {
	heading: string;
	items: readonly FindOrAskItem[];
};

export type FindOrAskTab = { id: string; label: string };

export type FindOrAskScope = { label: string; icon?: ReactNode };

export type FindOrAskAsk = {
	label: string;
	icon: ReactNode;
	/** "first" when the query reads like a question; default "last" */
	placement?: "first" | "last";
	onSelect(): void;
};

export type FindOrAskLabels = {
	/** Also the placeholder and the dialog's accessible name */
	title: string;
	close: string;
	changeType: string;
	leaveScope: string;
	open: string;
	/** The Ask group's heading */
	ask: string;
	loading: string;
	error: string;
	empty: string;
};

export type FindOrAskProps = {
	open: boolean;
	onOpenChange(open: boolean): void;
	query: string;
	onQueryChange(query: string): void;
	groups: readonly FindOrAskGroup[];
	tabs?: readonly FindOrAskTab[];
	tab?: string;
	onTabChange?(tab: string): void;
	/** The place results are narrowed to; drawn as a chip in the field */
	scope?: FindOrAskScope;
	onLeaveScope?(): void;
	ask?: FindOrAskAsk;
	/**
	 * "pending" while results have not arrived for the first time: skeleton rows stand in. "loading" while shown
	 * results are being replaced: they stay, under a thin bar.
	 */
	status?: "pending" | "loading" | "error";
	/** Replaces labels.empty when nothing can be listed, e.g. a paused workspace */
	emptyMessage?: string;
	/** Runs before the palette's own key handling; call preventDefault to take the key */
	onInputKeyDown?(event: KeyboardEvent<HTMLInputElement>): void;
	labels?: Partial<FindOrAskLabels>;
};

const defaultLabels: FindOrAskLabels = {
	title: "Find or ask",
	close: "Close",
	changeType: "Change type",
	leaveScope: "Leave scope",
	open: "Open",
	ask: "Ask",
	loading: "Loading…",
	error: "Couldn't load results.",
	empty: "No results found",
};

// cmdk's value for the Ask row; item ids are the caller's
const ASK_VALUE = "find-or-ask:ask";

const groupClassName =
	"[&_[cmdk-group-heading]]:flex [&_[cmdk-group-heading]]:h-8 [&_[cmdk-group-heading]]:items-center [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:text-label [&_[cmdk-group-heading]]:text-tertiary-foreground";

const rowClassName =
	"group flex h-9 cursor-pointer items-center gap-2.5 rounded-sm px-3 text-body outline-none select-none data-[selected=true]:bg-accent";

const metaToneClassName = {
	default: "text-tertiary-foreground",
	success: "text-success-text",
	error: "text-destructive-text",
} as const;

/** The ⌘K palette: find a page or result by name, or hand the query to Ask. */
export function FindOrAsk({
	open,
	onOpenChange,
	query,
	onQueryChange,
	groups,
	tabs = [],
	tab,
	onTabChange,
	scope,
	onLeaveScope,
	ask,
	status,
	emptyMessage,
	onInputKeyDown,
	labels: labelOverrides,
}: FindOrAskProps): JSX.Element {
	const labels = { ...defaultLabels, ...labelOverrides };
	const shownGroups = groups.filter((group) => group.items.length > 0);
	const hasTabs = tabs.length > 0;
	const canLeaveScope = Boolean(scope && onLeaveScope);

	// The top row is selected whenever the list changes. cmdk alone keeps a selection it made earlier, so Enter would
	// still run Ask after a match arrived above it
	const rowIds = shownGroups.flatMap((group) =>
		group.items.map((item) => item.id)
	);
	const topValue =
		ask && (ask.placement === "first" || rowIds.length === 0)
			? ASK_VALUE
			: (rowIds[0] ?? "");
	const listKey = [open, ask ? (ask.placement ?? "last") : "", ...rowIds].join(
		"\n"
	);
	const [selection, setSelection] = useState({ listKey, value: topValue });
	if (selection.listKey !== listKey) setSelection({ listKey, value: topValue });
	const busy = status === "pending" || status === "loading";
	const showSkeleton =
		status === "pending" || (status === "loading" && rowIds.length === 0);
	// A search with no rows yet has only Ask to offer, as a last resort
	const waiting = busy && rowIds.length === 0 && ask?.placement !== "first";

	const choose = (onSelect: () => void) => {
		onSelect();
		onOpenChange(false);
	};

	const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
		onInputKeyDown?.(e);
		if (e.defaultPrevented || e.nativeEvent.isComposing) return;

		// ← → change type while the field is empty; once there's a query they move the caret
		if (
			(e.key === "ArrowLeft" || e.key === "ArrowRight") &&
			query === "" &&
			hasTabs
		) {
			const currentIndex = tabs.findIndex((t) => t.id === tab);
			const nextIndex =
				e.key === "ArrowRight"
					? Math.min(currentIndex + 1, tabs.length - 1)
					: Math.max(currentIndex - 1, 0);
			const next = tabs[nextIndex];
			if (next && next.id !== tab) onTabChange?.(next.id);
			e.preventDefault();
		} else if (e.key === "Backspace" && query === "" && canLeaveScope) {
			onLeaveScope?.();
			e.preventDefault();
		} else if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && ask) {
			choose(ask.onSelect);
			e.preventDefault();
		} else if (e.key === "Enter" && waiting) {
			// Enter would hand the query to Ask before its match arrived. A click and ⌘↵ still ask
			e.preventDefault();
		}
	};

	const askGroup = ask && (
		<Command.Group heading={labels.ask} className={groupClassName}>
			<Command.Item
				value={ASK_VALUE}
				onSelect={() => choose(ask.onSelect)}
				className={rowClassName}
			>
				<span aria-hidden className="flex shrink-0">
					{ask.icon}
				</span>
				<span className="min-w-0 flex-1 truncate text-foreground">
					{ask.label}
				</span>
				<SelectedKeycap />
			</Command.Item>
		</Command.Group>
	);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent
				showCloseButton={false}
				className="gap-0 overflow-hidden p-0 [--dialog-max-width:45rem]"
			>
				<DialogTitle className="sr-only">{labels.title}</DialogTitle>
				{hasTabs && (
					<DialogDescription className="sr-only">
						Change type with the left and right arrow keys while the search is
						empty.
					</DialogDescription>
				)}
				<Command
					label={labels.title}
					className="flex flex-col overflow-hidden"
					shouldFilter={false}
					value={selection.value}
					onValueChange={(value) => setSelection({ listKey, value })}
					loop
					// Keep Ctrl+J/K/N/P for text editing in the field
					vimBindings={false}
				>
					<div
						className={cn(
							"flex h-13 items-center gap-2.5 px-5",
							!hasTabs && "border-b border-border"
						)}
					>
						<SearchIcon
							aria-hidden
							className="size-4 shrink-0 text-tertiary-foreground"
						/>
						{scope && (
							<span className="flex h-6 shrink-0 items-center gap-1.5 rounded-sm bg-muted pr-1 pl-1.5">
								{scope.icon && (
									<span aria-hidden className="flex shrink-0">
										{scope.icon}
									</span>
								)}
								<span className="text-body font-medium text-foreground">
									{scope.label}
								</span>
								{onLeaveScope && (
									<button
										type="button"
										aria-label={labels.leaveScope}
										tabIndex={-1}
										onClick={onLeaveScope}
										onKeyDown={stopEnterFromOpeningResult}
										className="flex size-4 items-center justify-center rounded-sm text-tertiary-foreground outline-none hover:text-foreground"
									>
										<XIcon aria-hidden className="size-3" />
									</button>
								)}
							</span>
						)}
						<Command.Input
							value={query}
							onValueChange={onQueryChange}
							onKeyDown={handleInputKeyDown}
							placeholder={labels.title}
							className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-tertiary-foreground"
						/>
						<DialogClose
							aria-label={labels.close}
							onKeyDown={stopEnterFromOpeningResult}
							className="shrink-0 rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
						>
							<XIcon aria-hidden className="size-4" />
						</DialogClose>
					</div>

					{hasTabs && (
						<div className="scrollbar-thin overflow-x-auto border-b border-border">
							<div className="flex gap-1 px-4 pb-3">
								{tabs.map((t) => (
									<button
										key={t.id}
										type="button"
										aria-pressed={t.id === tab}
										// The field keeps focus, so the arrows and Enter still reach the rows
										onMouseDown={(event) => event.preventDefault()}
										onClick={() => onTabChange?.(t.id)}
										onKeyDown={stopEnterFromOpeningResult}
										className={cn(
											"h-7 shrink-0 rounded-sm px-2.5 text-body whitespace-nowrap transition-colors",
											t.id === tab
												? "bg-accent font-medium text-foreground"
												: "text-muted-foreground hover:bg-muted hover:text-foreground"
										)}
									>
										{t.label}
									</button>
								))}
							</div>
						</div>
					)}

					<div aria-hidden className="relative">
						{status === "loading" && rowIds.length > 0 && (
							<div className="absolute inset-x-0 -top-px h-px animate-pulse bg-primary" />
						)}
					</div>

					<Command.List className="max-h-96 overflow-y-auto p-2">
						{ask?.placement === "first" && askGroup}

						{shownGroups.map((group) => (
							<Command.Group
								key={group.heading}
								heading={group.heading}
								className={groupClassName}
							>
								{group.items.map((item) => (
									<FindOrAskRow
										key={item.id}
										item={item}
										onSelect={() => choose(item.onSelect)}
									/>
								))}
							</Command.Group>
						))}

						{/* Not Command.Empty: the Ask row counts as an item for cmdk */}
						{shownGroups.length === 0 && !status && (
							<div className="px-3 py-6 text-center text-body text-tertiary-foreground">
								{emptyMessage ?? labels.empty}
							</div>
						)}

						{showSkeleton && <SkeletonGroup />}

						<p
							role="status"
							className={cn(
								"px-3 py-2 text-label text-tertiary-foreground empty:hidden",
								busy && "sr-only"
							)}
						>
							{busy ? labels.loading : status === "error" ? labels.error : ""}
						</p>

						{ask?.placement !== "first" && askGroup}
					</Command.List>

					<div className="flex h-11 items-center gap-5 border-t border-border px-5 text-label text-muted-foreground">
						<span className="flex items-center gap-1.5">
							{labels.close}{" "}
							<Keycap variant="soft" className="h-4 py-0">
								Esc
							</Keycap>
						</span>
						{tabs.length > 1 && (
							<span className="flex items-center gap-1.5">
								{labels.changeType}{" "}
								<Keys
									keys={[
										<ArrowLeftIcon key="left" />,
										<ArrowRightIcon key="right" />,
									]}
									variant="soft"
									size="sm"
									className="gap-0.5"
								/>
							</span>
						)}
						{canLeaveScope && (
							<span className="flex items-center gap-1.5">
								{labels.leaveScope}{" "}
								<Keycap variant="soft" size="sm">
									<DeleteIcon />
								</Keycap>
							</span>
						)}
						<span className="ml-auto flex items-center gap-1.5">
							{labels.open}{" "}
							<Keycap variant="soft" size="sm">
								<CornerDownLeftIcon />
							</Keycap>
						</span>
					</div>
				</Command>
			</DialogContent>
		</Dialog>
	);
}

/** cmdk's root treats Enter as "open the highlighted result", even on a focused button. */
function stopEnterFromOpeningResult(e: KeyboardEvent<HTMLElement>) {
	if (e.key === "Enter" || e.key === " ") e.stopPropagation();
}

function SelectedKeycap() {
	return (
		<Keycap
			variant="soft"
			size="sm"
			className="hidden group-data-[selected=true]:inline-flex"
		>
			<CornerDownLeftIcon />
		</Keycap>
	);
}

const skeletonWidths = ["w-2/5", "w-3/5", "w-1/3", "w-1/2", "w-2/5"];

/** Rows shaped like results; shown only after a short wait, so a quick answer never flashes them. */
function SkeletonGroup() {
	return (
		<div
			aria-hidden
			className="animate-in delay-(--motion-wait-skeleton) duration-(--motion-wait-skeleton-fade) fill-mode-both fade-in motion-reduce:animate-none"
		>
			<div className="flex h-8 items-center px-3">
				<Skeleton className="h-3 w-16" />
			</div>
			{skeletonWidths.map((width, index) => (
				<div key={index} className="flex h-9 items-center gap-2.5 px-3">
					<Skeleton className="size-4 shrink-0 rounded-sm" />
					<Skeleton className={cn("h-3", width)} />
				</div>
			))}
		</div>
	);
}

function FindOrAskRow({
	item,
	onSelect,
}: {
	item: FindOrAskItem;
	onSelect(): void;
}) {
	return (
		<Command.Item value={item.id} onSelect={onSelect} className={rowClassName}>
			{item.icon && (
				<span
					aria-hidden
					className="flex size-4 shrink-0 items-center justify-center text-muted-foreground"
				>
					{item.icon}
				</span>
			)}
			<span className="min-w-0 flex-1 truncate text-foreground">
				{item.prefix && (
					<span className="text-tertiary-foreground">{item.prefix}</span>
				)}
				{item.label}
				{item.description && (
					<span className="text-tertiary-foreground">
						{" "}
						· {item.description}
					</span>
				)}
			</span>
			{item.meta && (
				<span
					className={cn(
						"shrink-0 text-label",
						metaToneClassName[item.metaTone ?? "default"]
					)}
				>
					{item.meta}
				</span>
			)}
			{item.keys && <Keys keys={item.keys} variant="soft" />}
			<SelectedKeycap />
		</Command.Item>
	);
}

/** Open, query, tab and scope state for one palette. ⌘K (macOS) / Ctrl+K (elsewhere) toggles it; closing resets query, tab and scope. */
export function useFindOrAskState() {
	const [open, setOpenState] = useState(false);
	const [query, setQuery] = useState("");
	const [tab, setTab] = useState("all");
	const [scopeLeft, setScopeLeft] = useState(false);

	const setOpen = useCallback((next: boolean) => {
		setOpenState(next);
		if (next) return;
		setQuery("");
		setTab("all");
		setScopeLeft(false);
	}, []);

	// The wider place has its own tabs, so the one in view may not exist there
	const leaveScope = useCallback(() => {
		setScopeLeft(true);
		setTab("all");
	}, []);

	// Mod is ⌘ on macOS and Ctrl elsewhere, so Ctrl+K stays free on macOS, where
	// text fields use it to delete to the end of the line. Holding the keys
	// toggles once.
	useHotkey("Mod+K", () => setOpen(!open), {
		ignoreInputs: false,
		requireReset: true,
		stopPropagation: false,
	});

	return { open, setOpen, query, setQuery, tab, setTab, scopeLeft, leaveScope };
}
