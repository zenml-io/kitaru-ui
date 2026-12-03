import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge } from "@zenml/hashi/primitives/badge";
import { Button } from "@zenml/hashi/primitives/button";
import { RollingNumber } from "@zenml/hashi/components/RollingNumber";

import { MotionCrossfade } from "./MotionCrossfade";

const meta = {
	title: "Components/MotionCrossfade",
	component: MotionCrossfade,
	parameters: { layout: "padded" },
	args: { variant: "swap", swapKey: 0 },
	argTypes: {
		variant: { control: "inline-radio", options: ["swap", "fade"] },
		swapKey: { control: false },
		initial: { control: "boolean" },
	},
} satisfies Meta<typeof MotionCrossfade>;

export default meta;
type Story = StoryObj<typeof meta>;

const sessions = [
	{
		title: "Kettle return, 12 days after purchase",
		summary:
			"The agent looked up the order, waited on the policy service for 10 s, then issued the refund.",
	},
	{
		title: "Blender refund, damaged in transit",
		summary:
			"The policy lookup answered in 0.4 s and the agent escalated to a person, as the policy asks.",
	},
	{
		title: "Toaster exchange, wrong color",
		summary:
			"The agent offered an exchange and closed the session without a refund.",
	},
];

/** Loads settled; each press swaps the content and plays the entrance. */
export const Default: Story = {
	render: function Render(args) {
		const [index, setIndex] = React.useState(0);
		const session = sessions[index % sessions.length];
		return (
			<div className="flex w-96 flex-col gap-4">
				<div>
					<Button onClick={() => setIndex((i) => i + 1)}>Replay</Button>
				</div>
				<MotionCrossfade
					{...args}
					swapKey={index}
					className="flex flex-col gap-1 rounded-lg border bg-card p-4"
				>
					<span className="text-body font-medium text-foreground">
						{session.title}
					</span>
					<span className="text-body text-muted-foreground">
						{session.summary}
					</span>
				</MotionCrossfade>
			</div>
		);
	},
};

/**
 * Source-sized drawer fixture (1440 × 900): Previous step swaps the drawer
 * body in place, as in the prototype's step drawer. Replays the
 * `step-drawer-next` trace.
 */
const steps = [
	{ name: "lookup_order", title: "Looked up the order", file: "orders.py" },
	{ name: "lookup_policy", title: "Read the refund policy", file: "policy.py" },
	{
		name: "patch_fallback",
		title: "Changed the fallback in agent.py",
		file: "agent.py",
	},
	{ name: "run_evals", title: "Ran the refund evals", file: "evals.py" },
	{ name: "open_pr", title: "Opened a pull request", file: "agent.py" },
	{ name: "notify", title: "Posted the summary", file: "README.md" },
];

function Frame({ children }: { children: React.ReactNode }) {
	return (
		<div className="fixed inset-0 bg-muted">
			<main className="absolute top-2 right-2 bottom-2 left-16 flex overflow-hidden rounded-lg border bg-background">
				{children}
			</main>
		</div>
	);
}

export const Swap: Story = {
	parameters: { layout: "fullscreen" },
	render: function Render(args) {
		const [index, setIndex] = React.useState(2);
		const step = steps[index];
		return (
			<Frame>
				<div className="flex min-w-0 flex-1 flex-col pt-[35px]">
					<ul className="mx-auto flex w-[688px] flex-col">
						{steps.map((s, i) => (
							<li key={s.name}>
								<button
									type="button"
									aria-current={i === index ? "step" : undefined}
									onClick={() => setIndex(i)}
									className="relative flex h-8 w-full items-center px-3 text-left text-body text-foreground"
								>
									{i === index && (
										<span
											aria-hidden
											className="absolute inset-0 rounded-md bg-accent"
										/>
									)}
									<span className="relative font-mono">{s.name}</span>
								</button>
							</li>
						))}
					</ul>
				</div>
				<section
					aria-label={`Step ${index + 1} of ${steps.length}`}
					className="flex w-[440px] shrink-0 flex-col border-l"
				>
					<header
						data-fixture="header"
						className="flex h-[90px] shrink-0 flex-col justify-center gap-2 border-b px-5"
					>
						<div className="flex items-center gap-2">
							<span
								data-fixture="position"
								className="text-label text-tertiary-foreground tabular-nums"
							>
								<RollingNumber value={`Step ${index + 1} of ${steps.length}`} />
							</span>
							<span className="flex-1" />
							<Button
								size="sm"
								variant="ghost"
								disabled={index === 0}
								onClick={() => setIndex((i) => i - 1)}
							>
								Previous step
							</Button>
							<Button
								size="sm"
								variant="ghost"
								disabled={index === steps.length - 1}
								onClick={() => setIndex((i) => i + 1)}
							>
								Next step
							</Button>
						</div>
						<h2 className="truncate text-body font-medium text-foreground">
							{step.title}
						</h2>
					</header>
					<div className="flex h-8 shrink-0 items-center gap-4 border-b px-5 text-label text-muted-foreground">
						<span className="text-foreground">Diff</span>
						<span>Tool calls</span>
						<span>Logs</span>
					</div>
					<MotionCrossfade
						{...args}
						swapKey={step.name}
						role="region"
						aria-label={step.title}
						className="min-h-0 flex-1 overflow-y-auto px-5 py-4"
					>
						<div className="flex flex-col gap-2">
							<span className="font-mono text-label text-muted-foreground">
								returns_agent/{step.file}
							</span>
							<pre className="rounded-md bg-muted p-3 font-mono text-label text-foreground">
								{`try:\n    policy = lookup_policy(order.id, timeout=10)\nexcept PolicyTimeout:\n    return escalate(order)`}
							</pre>
						</div>
					</MotionCrossfade>
				</section>
			</Frame>
		);
	},
};

/**
 * Source-sized session drawer fixture: Previous session and Next session swap
 * the body. Replays the `session-next` and `session-previous` traces.
 */
export const Session: Story = {
	parameters: { layout: "fullscreen" },
	render: function Render(args) {
		const all = [...sessions].reverse();
		const [index, setIndex] = React.useState(all.length - 1);
		const session = all[index];
		return (
			<Frame>
				<div className="flex min-w-0 flex-1 flex-col px-5 pt-8">
					<h1 className="text-h20 text-foreground">
						Refunds after a failed policy lookup
					</h1>
				</div>
				<section
					aria-label={`Session ${index + 1} of ${all.length}`}
					className="flex w-[440px] shrink-0 flex-col border-l"
				>
					<header
						data-fixture="header"
						className="flex h-[146px] shrink-0 flex-col gap-3 border-b px-5 pt-[21px]"
					>
						<div className="flex items-center gap-2">
							<span className="text-label text-muted-foreground tabular-nums">
								<span aria-hidden>
									{index + 1} / {all.length}
								</span>
								<span>
									<span data-fixture="position" className="sr-only">
										<RollingNumber
											value={`Session ${index + 1} of ${all.length}`}
										/>
									</span>
								</span>
							</span>
							<span className="flex-1" />
							<Button
								size="sm"
								variant="ghost"
								disabled={index === 0}
								onClick={() => setIndex((i) => i - 1)}
							>
								Previous session
							</Button>
							<Button
								size="sm"
								variant="ghost"
								disabled={index === all.length - 1}
								onClick={() => setIndex((i) => i + 1)}
							>
								Next session
							</Button>
						</div>
						<div className="flex flex-col gap-1 pt-[2px]">
							<h2 className="h-5 truncate text-body font-medium text-foreground">
								{session.title}
							</h2>
							<div>
								<Badge variant="outline">Meridian support agent</Badge>
							</div>
						</div>
					</header>
					<MotionCrossfade
						{...args}
						swapKey={index}
						role="region"
						aria-label={session.title}
						className="min-h-0 flex-1 overflow-y-auto px-5 py-4"
					>
						<p className="text-body text-foreground">{session.summary}</p>
					</MotionCrossfade>
				</section>
			</Frame>
		);
	},
};
