import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";
import { cn } from "@zenml/hashi/lib/utils";

import { GlideHighlight } from "./GlideHighlight";

const meta = {
	title: "Components/GlideHighlight",
	component: GlideHighlight,
	parameters: { layout: "padded" },
} satisfies Meta<typeof GlideHighlight>;

export default meta;
type Story = StoryObj<typeof meta>;

const chats = [
	"Refunds skip the policy check",
	"Kettle return, 12 days late",
	"Blender refund, damaged",
	"Toaster exchange, wrong color",
	"Weekly refund summary",
];

function Row({
	label,
	active,
	onSelect,
	className,
}: {
	label: string;
	active?: boolean;
	onSelect?: () => void;
	className?: string;
}) {
	return (
		<button
			type="button"
			data-glide-row
			data-active={active || undefined}
			aria-current={active ? "page" : undefined}
			onClick={onSelect}
			className={cn(
				"text-body focus-visible:outline-primary relative flex h-7 shrink-0 items-center rounded-sm px-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2",
				active
					? "text-foreground"
					: "text-muted-foreground hover:text-foreground",
				className
			)}
		>
			<span className="truncate">{label}</span>
		</button>
	);
}

/** Hover a row: one highlight glides to it, and returns to the active row when the pointer leaves. */
export const Default: Story = {
	render: function Render(args) {
		const [active, setActive] = React.useState(0);
		return (
			<GlideHighlight {...args} className="flex w-56 flex-col gap-px">
				{chats.map((chat, index) => (
					<Row
						key={chat}
						label={chat}
						active={index === active}
						onSelect={() => setActive(index)}
					/>
				))}
			</GlideHighlight>
		);
	},
};

/** Arrow keys move the active row; the highlight follows it without a pointer. */
export const KeyboardActive: Story = {
	render: function Render() {
		const [active, setActive] = React.useState(0);
		return (
			<GlideHighlight
				className="flex w-56 flex-col gap-px"
				onKeyDown={(event) => {
					if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
					event.preventDefault();
					const step = event.key === "ArrowDown" ? 1 : -1;
					setActive((i) => (i + step + chats.length) % chats.length);
				}}
			>
				{chats.map((chat, index) => (
					<Row
						key={chat}
						label={chat}
						active={index === active}
						onSelect={() => setActive(index)}
					/>
				))}
			</GlideHighlight>
		);
	},
	play: async ({ canvas, canvasElement, userEvent }) => {
		const first = canvas.getByRole("button", { name: chats[0] });
		await userEvent.click(first);
		// Hover wins over the active row, as in the source, so the pointer leaves before the keys move it
		await userEvent.unhover(first);
		await userEvent.keyboard("{ArrowDown}{ArrowDown}");
		const layer = canvasElement.querySelector<HTMLElement>(
			"[data-slot='glide-highlight-layer']"
		)!;
		const row = canvas.getByRole("button", { name: chats[2] });
		await waitFor(() =>
			expect(layer.getBoundingClientRect().top).toBeCloseTo(
				row.getBoundingClientRect().top,
				0
			)
		);
	},
};

/** A caller's ref gets the element and the highlight still measures it. */
export const WithRef: Story = {
	render: function Render() {
		const ref = React.useRef<HTMLDivElement>(null);
		return (
			<GlideHighlight ref={ref} className="flex w-56 flex-col gap-px">
				<Row label={chats[0]} active />
			</GlideHighlight>
		);
	},
	play: async ({ canvasElement }) => {
		const layer = canvasElement.querySelector<HTMLElement>(
			"[data-slot='glide-highlight-layer']"
		)!;
		await waitFor(() => expect(layer.style.opacity).toBe("1"));
		await expect(layer.style.height).not.toBe("0px");
	},
};

/** Bot rows (30 px) and chat rows (28 px): the layer takes each row's own height. */
export const UnequalRows: Story = {
	render: () => <Sidebar />,
};

/** The layer measures inside the scrolled list, so it stays on its row after a scroll or a resize. */
export const ScrollAndResize: Story = {
	render: function Render() {
		const [wide, setWide] = React.useState(false);
		const many = [...chats, ...chats, ...chats];
		return (
			<div className="flex flex-col items-start gap-4">
				<Button variant="secondary" onClick={() => setWide((w) => !w)}>
					{wide ? "Narrow rows" : "Widen rows"}
				</Button>
				<GlideHighlight
					className={cn(
						"flex h-48 flex-col gap-px overflow-y-auto",
						wide ? "w-80" : "w-56"
					)}
				>
					{many.map((chat, index) => (
						<Row key={`${chat}-${index}`} label={chat} active={index === 7} />
					))}
				</GlideHighlight>
			</div>
		);
	},
};

/** A second hover before the glide lands retargets from wherever the layer is. */
export const Interrupted: Story = {
	render: function Render() {
		const ref = React.useRef<HTMLDivElement>(null);
		const hover = (index: number) =>
			ref.current
				?.querySelectorAll("[data-glide-row]")
				[index]?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
		return (
			<div className="flex flex-col items-start gap-4">
				<Button
					onClick={() => {
						hover(0);
						requestAnimationFrame(() => {
							hover(4);
							setTimeout(() => hover(1), 80);
						});
					}}
				>
					Replay
				</Button>
				<div ref={ref}>
					<GlideHighlight className="flex w-56 flex-col gap-px">
						{chats.map((chat, index) => (
							<Row key={chat} label={chat} active={index === 0} />
						))}
					</GlideHighlight>
				</div>
			</div>
		);
	},
};

const bots = [
	{ name: "Hulk", chats: chats.slice(0, 3) },
	{ name: "Ledger", chats: chats.slice(3) },
];

/**
 * Source-sized sidebar fixture: bot rows and their chats, with the highlight
 * inset to the panel edge. Replays the `sidebar-glide` trace.
 */
function Sidebar() {
	const [active, setActive] = React.useState("Refunds skip the policy check");
	return (
		<GlideHighlight
			className="flex w-[223px] flex-col gap-px"
			highlightClassName="inset-x-0"
		>
			{bots.map((bot, index) => (
				<div
					key={bot.name}
					className={cn("relative flex flex-col gap-px", index > 0 && "mt-1.5")}
				>
					<button
						type="button"
						data-glide-row
						className="relative flex h-7.5 shrink-0 items-center gap-2 rounded-sm px-2 text-left text-body font-medium text-foreground"
					>
						<span className="size-6 shrink-0 rounded-full bg-primary/40" />
						<span className="truncate">{bot.name}</span>
					</button>
					{bot.chats.map((chat) => (
						<Row
							key={chat}
							label={chat}
							active={chat === active}
							onSelect={() => setActive(chat)}
							className="pl-7"
						/>
					))}
				</div>
			))}
		</GlideHighlight>
	);
}

export const SidebarGlide: Story = {
	parameters: { layout: "fullscreen" },
	render: () => (
		<main className="min-h-[900px] w-[1440px] bg-background pt-[95px] pl-[73px]">
			<Sidebar />
		</main>
	),
};
