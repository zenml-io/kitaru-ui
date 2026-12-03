import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronLeft } from "lucide-react";

import { MotionCrossfade } from "@zenml/hashi/components/MotionCrossfade";
import { slot } from "@zenml/hashi/lib/motion";
import { Badge } from "@zenml/hashi/primitives/badge";
import { Button } from "@zenml/hashi/primitives/button";
import { Input } from "@zenml/hashi/primitives/input";
import { Label } from "@zenml/hashi/primitives/label";

import { MotionPresence } from "./MotionPresence";

const meta = {
	title: "Components/MotionPresence",
	component: MotionPresence,
	parameters: { layout: "padded" },
	args: { preset: "slot", show: false, mode: "popLayout" },
	argTypes: {
		preset: { control: "inline-radio", options: ["slot", "side"] },
		mode: { control: "inline-radio", options: ["popLayout", "sync", "wait"] },
		show: { control: false },
	},
} satisfies Meta<typeof MotionPresence>;

export default meta;
type Story = StoryObj<typeof meta>;

function Panel({ title }: { title: string }) {
	return (
		<div className="flex h-full flex-col gap-1 border-l bg-card p-4">
			<span className="text-body font-medium text-foreground">{title}</span>
			<span className="text-body text-muted-foreground">
				Watches the refunds queue and flags any refund issued without a policy.
			</span>
		</div>
	);
}

function Thread() {
	return (
		<div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
			<span className="text-body font-medium text-foreground">
				Refunds after a failed policy lookup
			</span>
			<span className="text-body text-muted-foreground">
				8 refunds went out after the policy lookup failed. The agent called
				issue_refund when it should have escalated.
			</span>
		</div>
	);
}

/**
 * Loads closed. The toggle opens and closes the panel; the thread beside it
 * takes the released width at once while the panel fades out.
 */
export const Default: Story = {
	render: function Render(args) {
		const [show, setShow] = React.useState(false);
		return (
			<div className="flex flex-col gap-4">
				<div>
					<Button onClick={() => setShow((s) => !s)}>
						{show ? "Close panel" : "Open panel"}
					</Button>
				</div>
				<div className="relative flex h-48 max-w-3xl overflow-hidden rounded-lg border">
					<Thread />
					<MotionPresence
						{...args}
						show={show}
						className="relative h-full w-72 shrink-0"
					>
						<Panel title="Refunds bot" />
					</MotionPresence>
				</div>
			</div>
		);
	},
};

/** The left-panel preset: opacity only, 300 ms in and 210 ms out. */
export const Side: Story = {
	args: { preset: "side" },
	render: function Render(args) {
		const [show, setShow] = React.useState(false);
		return (
			<div className="flex flex-col gap-4">
				<div>
					<Button onClick={() => setShow((s) => !s)}>
						{show ? "Hide bots" : "Show bots"}
					</Button>
				</div>
				<div className="relative flex h-48 max-w-3xl overflow-hidden rounded-lg border">
					<MotionPresence
						{...args}
						show={show}
						className="relative h-full w-60 shrink-0 border-r bg-muted p-4"
					>
						<span className="text-body font-medium text-foreground">Bots</span>
					</MotionPresence>
					<Thread />
				</div>
			</div>
		);
	},
};

/**
 * Opens the panel and closes it again before the entrance ends, so the exit
 * starts from wherever the entrance was.
 */
export const Interrupt: Story = {
	render: function Render(args) {
		const [show, setShow] = React.useState(false);
		const timer = React.useRef<number | undefined>(undefined);
		React.useEffect(() => () => window.clearTimeout(timer.current), []);
		const replay = () => {
			window.clearTimeout(timer.current);
			setShow(true);
			// Halfway through the 180 ms entrance
			timer.current = window.setTimeout(
				() => setShow(false),
				(slot.enter * 1000) / 2
			);
		};
		return (
			<div className="flex flex-col gap-4">
				<div>
					<Button onClick={replay}>Replay</Button>
				</div>
				<div className="relative flex h-48 max-w-3xl overflow-hidden rounded-lg border">
					<Thread />
					<MotionPresence
						{...args}
						show={show}
						className="relative h-full w-72 shrink-0"
					>
						<Panel title="Refunds bot" />
					</MotionPresence>
				</div>
			</div>
		);
	},
};

function Frame({ children }: { children: React.ReactNode }) {
	return (
		<div className="fixed inset-0 bg-muted">
			<main className="absolute top-2 right-2 bottom-2 left-16 flex overflow-hidden rounded-lg border bg-background">
				{children}
			</main>
		</div>
	);
}

const bots = ["Refunds bot", "Pipeline cost bot", "Data quality checker"];

/**
 * Source-sized composition (1440 × 900): Open chat replaces Home with the
 * chat, which fades in, and the bots panel fades in beside it with the side
 * preset. Replays the `home-to-chat` trace; the back button returns Home.
 */
export const Composed: Story = {
	args: { preset: "side" },
	parameters: { layout: "fullscreen" },
	render: function Render(args) {
		const [chat, setChat] = React.useState(false);
		return (
			<Frame>
				<MotionPresence
					{...args}
					show={chat}
					className="relative flex w-60 shrink-0 flex-col gap-1 border-r bg-muted p-3"
				>
					{bots.map((bot) => (
						<span
							key={bot}
							className="flex h-8 items-center px-2 text-body text-foreground"
						>
							{bot}
						</span>
					))}
				</MotionPresence>
				<MotionCrossfade
					variant="fade"
					swapKey={chat ? "chat" : "home"}
					className="flex min-w-0 flex-1 flex-col"
				>
					{chat ? (
						<header className="flex h-14 shrink-0 items-center gap-2 border-b pr-5 pl-3">
							<Button
								size="icon-sm"
								variant="ghost"
								aria-label="Back to Home"
								onClick={() => setChat(false)}
							>
								<ChevronLeft />
							</Button>
							<span
								data-fixture="chat-orb"
								className="size-6 shrink-0 rounded-full bg-primary"
							/>
							<h1 className="ml-0.5 w-[223.78px] shrink-0 truncate text-body font-medium text-foreground">
								Refunds after a failed policy lookup
							</h1>
							<Badge
								data-fixture="pill"
								variant="neutral"
								className="h-[22px] w-[60.11px] justify-center"
							>
								Needs you
							</Badge>
						</header>
					) : (
						<div className="flex flex-col items-center px-5 pt-16">
							<div className="flex w-full max-w-[760px] flex-col">
								<header className="flex flex-col gap-2">
									<h1 className="text-h24 text-foreground">Good morning</h1>
									<p className="text-title font-normal text-muted-foreground">
										One finding needs you.
									</p>
								</header>
								<article className="mt-[68px] flex items-start gap-3 rounded-lg border bg-card p-6">
									<span
										data-fixture="home-orb"
										className="size-6 shrink-0 rounded-full bg-primary"
									/>
									<div className="flex min-w-0 flex-1 flex-col gap-2">
										<span className="text-body font-medium text-foreground">
											8 refunds went out after the policy lookup failed
										</span>
										<span className="text-body text-muted-foreground">
											The agent called issue_refund when it should have
											escalated.
										</span>
										<div>
											<Button size="sm" onClick={() => setChat(true)}>
												Open chat
											</Button>
										</div>
									</div>
								</article>
							</div>
						</div>
					)}
				</MotionCrossfade>
			</Frame>
		);
	},
};

const listed = [
	["Refunds bot", "Watches the Meridian support agent"],
	["Pipeline cost bot", "Watches pipeline cost and prompts"],
	["Data quality checker", "Watches training data before each run"],
] as const;

/**
 * Source-sized form slot (1440 × 900): New bot pushes the form in with the
 * slot preset and focuses its first field; Cancel lifts it out of the flow,
 * so the grid takes the width back at once while the form leaves. Replays
 * the `form-panel-in` and `form-panel-out` traces.
 */
export const FormPanel: Story = {
	args: { preset: "slot" },
	parameters: { layout: "fullscreen" },
	render: function Render(args) {
		const [open, setOpen] = React.useState(false);
		return (
			<Frame>
				<div className="flex min-w-0 flex-1 flex-col">
					<header className="flex h-14 shrink-0 items-center border-b px-5">
						<h1 className="text-body font-medium text-foreground">Bots</h1>
					</header>
					<div className="min-h-0 flex-1 overflow-y-auto">
						<div className="mx-auto flex w-full max-w-[760px] flex-col px-5 pt-8 pb-12">
							<ul className="grid h-[458px] grid-cols-2 gap-3">
								{listed.map(([name, about]) => (
									<li
										key={name}
										className="flex flex-col gap-1 rounded-lg border bg-card p-4"
									>
										<span className="text-body font-medium text-foreground">
											{name}
										</span>
										<span className="text-body text-muted-foreground">
											{about}
										</span>
									</li>
								))}
								<li className="flex">
									<Button
										variant="outline"
										className="h-full w-full"
										onClick={() => setOpen(true)}
									>
										New bot
									</Button>
								</li>
							</ul>
						</div>
					</div>
				</div>
				<MotionPresence
					{...args}
					show={open}
					className="relative flex h-full w-[440px] shrink-0 flex-col"
				>
					<form
						aria-label="New bot"
						className="flex min-h-0 min-w-0 flex-1 flex-col border-l bg-background"
						onSubmit={(event) => {
							event.preventDefault();
							setOpen(false);
						}}
					>
						<header className="flex shrink-0 flex-col gap-0.5 border-b px-4 py-3">
							<span className="text-body font-medium text-foreground">
								New bot
							</span>
							<span className="text-body text-muted-foreground">
								Point it at a workspace and say what to watch
							</span>
						</header>
						<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
							<div className="flex flex-col gap-2">
								<Label htmlFor="new-bot-name">Name</Label>
								{/* The prototype focuses the first field as the form opens */}
								<Input id="new-bot-name" autoFocus placeholder="Refunds bot" />
							</div>
						</div>
						<footer className="flex shrink-0 justify-end gap-2 border-t px-4 py-3">
							<Button
								type="button"
								variant="outline"
								onClick={() => setOpen(false)}
							>
								Cancel
							</Button>
							<Button type="submit">Create bot</Button>
						</footer>
					</form>
				</MotionPresence>
			</Frame>
		);
	},
};
