import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Menu, Plus, Search } from "lucide-react";

import { Button } from "../button/button";
import { Input } from "../input/input";
import { Separator } from "../separator/separator";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

/**
 * `Popover` is the Base UI popover wrapped with hashi surface styling: a
 * `bg-popover` card with border, shadow, and open/close animations. The
 * portal and positioning behavior are runtime-only; only the content
 * surface is drawn in Figma.
 */
const meta: Meta<typeof PopoverContent> = {
	title: "Primitives/Popover",
	component: PopoverContent,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=1156-5",
		},
	},
};

export default meta;
type Story = StoryObj<typeof PopoverContent>;

// Default: a minimal trigger-driven popover.
export const Default: Story = {
	render: () => (
		<Popover>
			<PopoverTrigger render={<Button variant="outline" />}>
				Show details
			</PopoverTrigger>
			<PopoverContent align="start">
				<p className="text-sm text-foreground">
					Evaluations recompute on every replay, so scores stay comparable
					across versions.
				</p>
			</PopoverContent>
		</Popover>
	),
};

// The single always-open story: rendered open so the portalled popup is
// captured. Kept non-inline (its own iframe) so the popup doesn't overlap
// the autodocs prose; every other story is trigger-driven. The popup is a
// role="dialog" node, so it needs an accessible name (aria-label) when open.
export const Open: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 360 } } },
	render: () => (
		<Popover defaultOpen>
			<PopoverTrigger render={<Button variant="outline" />}>
				Show details
			</PopoverTrigger>
			<PopoverContent align="start" aria-label="Evaluation rationale">
				<div className="flex flex-col gap-1.5">
					<p className="text-sm font-medium text-foreground">
						Evaluation rationale
					</p>
					<p className="text-sm text-muted-foreground">
						The answer cites a policy revision that was superseded before this
						session ran.
					</p>
				</div>
			</PopoverContent>
		</Popover>
	),
};

/**
 * Kaizen's project menu shell, open. A second always-open story so the
 * Kaizen shell (10px corners from --menu-radius) can be checked under
 * `brand:kaizen`. The composition passes the menu's 280px
 * width, 6px inset and 2px gap through className; the find field, the
 * heading and the row groups are app composition, not Hashi.
 */
export const KaizenFindPopover: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
	render: () => (
		<Popover defaultOpen>
			<PopoverTrigger render={<Button variant="outline" />}>
				forecasting
			</PopoverTrigger>
			<PopoverContent
				align="start"
				collisionPadding={8}
				aria-label="All projects"
				className="flex w-70 flex-col gap-0.5 p-1.5"
			>
				<div className="flex h-8 items-center gap-2 border-b border-muted px-2">
					<Search
						aria-hidden
						className="size-3.5 shrink-0 text-tertiary-foreground"
					/>
					<Input
						aria-label="Find project"
						placeholder="Find project"
						className="h-auto min-w-0 flex-1 rounded-none border-0 bg-transparent p-0 text-sm text-foreground shadow-none [--field-ring:transparent] placeholder:text-tertiary-foreground md:text-sm dark:bg-transparent"
					/>
				</div>
				<div>
					<div className="px-2 pt-2 pb-1 text-xs text-tertiary-foreground">
						Recent
					</div>
					<div className="flex flex-col gap-0.5">
						<button
							type="button"
							aria-current="true"
							className="flex h-8 items-center gap-2 rounded-sm bg-accent px-2 text-left text-sm text-foreground"
						>
							<span
								aria-hidden
								className="grid size-4.5 shrink-0 place-items-center rounded-[5px] bg-primary text-[10px] font-bold text-primary-foreground"
							>
								F
							</span>
							<span className="min-w-0 flex-1 truncate">forecasting</span>
							<Check
								aria-hidden
								className="size-3.5 shrink-0 text-primary"
								strokeWidth={2.5}
							/>
						</button>
						<button
							type="button"
							className="flex h-8 items-center gap-2 rounded-sm px-2 text-left text-sm text-foreground hover:bg-accent"
						>
							<span
								aria-hidden
								className="grid size-4.5 shrink-0 place-items-center rounded-[5px] bg-warning text-[10px] font-bold text-primary-foreground"
							>
								C
							</span>
							<span className="min-w-0 flex-1 truncate">churn</span>
						</button>
					</div>
					<Separator className="my-0.5 bg-muted" />
					<div className="flex flex-col gap-0.5">
						<button
							type="button"
							className="flex h-8 items-center gap-2 rounded-sm px-2 text-left text-sm text-foreground hover:bg-accent"
						>
							<Menu
								aria-hidden
								className="size-3.5 shrink-0 text-tertiary-foreground"
							/>
							<span className="min-w-0 flex-1 truncate">All projects</span>
						</button>
						<button
							type="button"
							className="flex h-8 items-center gap-2 rounded-sm px-2 text-left text-sm text-foreground hover:bg-accent"
						>
							<Plus aria-hidden className="size-3.5 shrink-0 text-keycap" />
							<span className="min-w-0 flex-1 truncate">New project</span>
						</button>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	),
};

// `anchor` positions the popup against something other than its trigger,
// including a virtual element — an object that only reports a rect. This is
// what lets a popup follow a text selection, which has no element of its own.
// A FUNCTION anchor is re-read, so the popup tracks as the page scrolls
// instead of freezing where the selection ended. Positioning is runtime-only,
// so nothing here changes the drawn surface.
export const VirtualAnchor: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
	render: () => (
		<div className="relative h-56">
			<span
				id="popover-anchor-target"
				className="absolute top-6 left-6 border-b-2 border-primary bg-primary/12"
			>
				a stretch of recorded text
			</span>
			<Popover defaultOpen>
				<PopoverContent
					align="start"
					aria-label="Note on this passage"
					anchor={{
						getBoundingClientRect: () =>
							document
								.getElementById("popover-anchor-target")!
								.getBoundingClientRect(),
					}}
				>
					<p className="text-sm text-muted-foreground">
						Anchored to the marked text, not to a trigger.
					</p>
				</PopoverContent>
			</Popover>
		</div>
	),
};

// Alignment of the popup relative to its trigger.
export const Alignments: Story = {
	render: () => (
		<div className="flex flex-wrap items-start gap-3">
			{(["start", "center", "end"] as const).map((align) => (
				<Popover key={align}>
					<PopoverTrigger render={<Button variant="outline" />}>
						align={align}
					</PopoverTrigger>
					<PopoverContent align={align} className="w-56">
						<p className="text-sm text-muted-foreground">
							Aligned to the {align} edge of the trigger.
						</p>
					</PopoverContent>
				</Popover>
			))}
		</div>
	),
};

// Realistic: the sessions Import handoff — a CLI command surfaced in a
// popover under the Import button. Plain text stand-ins for the app's
// CodeBlock composition (stories never import app components).
export const ImportHandoff: Story = {
	name: "Composed — Import handoff",
	render: () => (
		<Popover>
			<PopoverTrigger render={<Button variant="outline" />}>
				Import
			</PopoverTrigger>
			<PopoverContent align="start" className="w-[420px]">
				<div className="flex flex-col gap-2.5">
					<p className="text-sm text-foreground">
						Run this from the repo that hosts docs-agent.
					</p>
					<p className="rounded-md bg-foreground p-3 font-mono text-xs text-background">
						kitaru session import langfuse --project prod --since 30d --agent
						docs-agent
					</p>
					<p className="font-mono text-2xs text-muted-foreground">
						Template repo: kitaru session import jsonl ./traces.jsonl
					</p>
				</div>
			</PopoverContent>
		</Popover>
	),
};
