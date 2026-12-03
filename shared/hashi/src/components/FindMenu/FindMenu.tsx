"use client";

import { Check, Search } from "lucide-react";
import { Command } from "cmdk";
import { Fragment, useRef, useState, type ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";
import { Popover, PopoverContent } from "@zenml/hashi/primitives/popover";

export type FindMenuItem = {
	id: string;
	label: string;
	/** Matched by the field; the label is used when absent. */
	keywords?: string[];
	lead?: ReactNode;
	trail?: ReactNode;
	checked?: boolean;
	muted?: boolean;
	/** A heading over the first row of each group; hidden while filtering. */
	group?: string;
	onSelect(): void;
};

const row =
	"text-body text-foreground relative flex h-8 shrink-0 items-center gap-2 rounded-sm px-2 py-0 outline-none select-none data-[selected=true]:bg-muted [&_svg:not([class*='size-'])]:size-auto [&_svg:not([class*='text-'])]:text-current";

/**
 * The workspace and project switchers: a Find field over the list, then "All …" and "New …".
 * The field filters the list only; the footer rows always show. `trigger` is placed inside the
 * popover root, so it is a `PopoverTrigger` (or an element rendering one).
 */
export function FindMenu({
	trigger,
	label,
	placeholder,
	heading,
	items,
	footer,
	empty,
	width = 280,
	side = "bottom",
}: {
	trigger: ReactNode;
	label: string;
	placeholder: string;
	heading?: string;
	items: readonly FindMenuItem[];
	footer: readonly FindMenuItem[];
	empty: string;
	width?: number;
	/** The rail's switchers open to its right. */
	side?: "bottom" | "right";
}) {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const input = useRef<HTMLInputElement>(null);
	const q = query.trim().toLowerCase();
	const shown = q
		? items.filter((item) =>
				[item.label, ...(item.keywords ?? [])].some((text) =>
					text.toLowerCase().includes(q)
				)
			)
		: items;
	const pick = (item: FindMenuItem) => {
		setOpen(false);
		item.onSelect();
	};
	const current = items.find((item) => item.checked)?.id ?? items[0]?.id ?? "";

	return (
		<Popover
			open={open}
			onOpenChange={(next) => {
				setOpen(next);
				if (!next) setQuery("");
			}}
		>
			{trigger}
			<PopoverContent
				side={side}
				align="start"
				sideOffset={side === "right" ? 12 : 6}
				collisionPadding={8}
				initialFocus={input}
				aria-label={label}
				style={{ width, maxWidth: "var(--available-width)" }}
				className="flex min-w-0 flex-col gap-0.5 border-border bg-card p-1.5 text-foreground outline-none"
			>
				<Command
					shouldFilter={false}
					loop
					defaultValue={current}
					label={label}
					className="flex flex-col gap-0.5"
				>
					<div className="flex h-8 items-center gap-2 border-b border-muted px-2">
						<Search
							aria-hidden
							className="size-3.5 shrink-0 text-tertiary-foreground"
						/>
						<Command.Input
							ref={input}
							value={query}
							onValueChange={setQuery}
							placeholder={placeholder}
							className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-tertiary-foreground"
						/>
					</div>
					<Command.List>
						{heading && !q && (
							<div className="px-2 pt-2 pb-1 text-label text-tertiary-foreground">
								{heading}
							</div>
						)}
						{shown.length === 0 && (
							<div className="flex h-8 items-center px-2 text-body text-tertiary-foreground">
								{empty}
							</div>
						)}
						<div className="flex flex-col gap-0.5">
							{shown.map((item, index) => (
								<Fragment key={item.id}>
									{!q &&
										item.group &&
										item.group !== shown[index - 1]?.group && (
											<>
												{index > 0 && (
													<div aria-hidden className="my-0.5 h-px bg-muted" />
												)}
												<div className="px-2 pt-1.5 pb-1 text-label text-tertiary-foreground">
													{item.group}
												</div>
											</>
										)}
									<FindRow item={item} onPick={pick} />
								</Fragment>
							))}
						</div>
						<div aria-hidden className="my-0.5 h-px bg-muted" />
						<div className="flex flex-col gap-0.5">
							{footer.map((item) => (
								<FindRow key={item.id} item={item} onPick={pick} />
							))}
						</div>
					</Command.List>
				</Command>
			</PopoverContent>
		</Popover>
	);
}

function FindRow({
	item,
	onPick,
}: {
	item: FindMenuItem;
	onPick(item: FindMenuItem): void;
}) {
	return (
		<Command.Item value={item.id} onSelect={() => onPick(item)} className={row}>
			{item.lead}
			<span
				className={cn(
					"min-w-0 flex-1 truncate",
					item.muted && "text-muted-foreground"
				)}
			>
				{item.label}
			</span>
			{item.trail}
			{item.checked && (
				<Check
					strokeWidth={2.5}
					className="size-3.5 shrink-0 text-primary-text"
					aria-label="Current"
				/>
			)}
		</Command.Item>
	);
}
