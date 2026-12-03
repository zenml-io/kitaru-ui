import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import {
	dur,
	ease,
	cubicBezier,
	press,
	spring,
	stagger,
	staggerDelay,
} from "@zenml/hashi/lib/motion";
import { Button } from "@zenml/hashi/primitives/button";
import { Card } from "@zenml/hashi/primitives/card";

import {
	frameFixtures,
	highNoise,
	traces,
	type MotionEntry,
} from "../../scripts/motion/manifest.mjs";

const meta = {
	title: "Foundations/Motion",
	parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Mounts settled, like loaded history. Replay remounts the samples at their
 * start (no transition on mount), then flips them two frames later so the
 * browser has painted the start state, and the transition runs from there.
 */
function useReplay() {
	const [epoch, setEpoch] = React.useState(0);
	const [played, setPlayed] = React.useState(true);
	React.useEffect(() => {
		if (epoch === 0) return;
		let second = 0;
		const first = requestAnimationFrame(() => {
			second = requestAnimationFrame(() => setPlayed(true));
		});
		return () => {
			cancelAnimationFrame(first);
			cancelAnimationFrame(second);
		};
	}, [epoch]);
	// One render remounts the samples and puts them at the start together
	const replay = () => {
		setPlayed(false);
		setEpoch((e) => e + 1);
	};
	return { epoch, played, replay };
}

const durations = [
	["press", "--motion-press", dur.press],
	["feedback", "--motion-feedback", dur.feedback],
	["glide", "--motion-glide", dur.glide],
	["fadeUp", "--motion-fade-up", dur.fadeUp],
	["enter", "--motion-enter", dur.enter],
	["roll", "--motion-roll", dur.roll],
	["settle", "--motion-settle", dur.settle],
	["reduced", "--motion-reduced", dur.reduced],
] as const;

function Track({
	played,
	duration,
	timing,
}: {
	played: boolean;
	duration: string;
	timing: string;
}) {
	return (
		<div className="relative h-3 w-64 shrink-0 rounded-full bg-muted">
			<div
				data-slot="motion-sample"
				data-played={played}
				className="size-3 rounded-full bg-primary transition-transform data-[played=true]:translate-x-61 motion-reduce:transition-none"
				style={{
					transitionDuration: duration,
					transitionTimingFunction: timing,
				}}
			/>
		</div>
	);
}

function Row({
	name,
	value,
	children,
}: {
	name: string;
	value: string;
	children: React.ReactNode;
}) {
	return (
		<div className="flex flex-wrap items-center gap-x-4 gap-y-1">
			<div className="flex w-72 shrink-0 flex-col">
				<span className="font-mono text-value text-foreground">{name}</span>
				<span className="font-mono text-label text-muted-foreground">
					{value}
				</span>
			</div>
			{children}
		</div>
	);
}

function Section({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}) {
	return (
		<section className="flex flex-col gap-3">
			<h2 className="text-eyebrow text-muted-foreground uppercase">{title}</h2>
			{children}
		</section>
	);
}

/**
 * Every duration and ease from `@zenml/hashi/lib/motion`, played through its
 * CSS twin. Durations run on the settle curve; eases run for the settle
 * duration. Springs need a motion runtime, so they are listed as parameters.
 */
export const TokensReplay: Story = {
	render: function Render() {
		const { epoch, played, replay } = useReplay();
		return (
			<div className="flex flex-col gap-8">
				<div>
					<Button onClick={replay}>Replay</Button>
				</div>
				<div key={epoch} className="flex flex-col gap-8">
					<Section title="Durations">
						{durations.map(([name, variable, seconds]) => (
							<Row
								key={name}
								name={`dur.${name}`}
								value={`${variable} · ${Math.round(seconds * 1000)} ms`}
							>
								<Track
									played={played}
									duration={`var(${variable})`}
									timing="var(--motion-ease-settle)"
								/>
							</Row>
						))}
					</Section>
					<Section title="Eases">
						{Object.entries(ease).map(([name, points]) => (
							<Row
								key={name}
								name={`ease.${name}`}
								value={`ease-${name} · ${cubicBezier(points)}`}
							>
								<Track
									played={played}
									duration="var(--motion-settle)"
									timing={`var(--motion-ease-${name})`}
								/>
							</Row>
						))}
					</Section>
					<Section title="Stagger">
						<Row
							name="staggerDelay(i)"
							value={`row ${stagger.row * 1000} ms · block ${stagger.block * 1000} ms · cap ${stagger.max}`}
						>
							<div className="flex gap-1">
								{Array.from({ length: 16 }, (_, index) => (
									<div
										key={index}
										data-slot="motion-sample"
										data-played={played}
										className="size-3 rounded-xs bg-primary opacity-0 transition-opacity data-[played=true]:opacity-100 motion-reduce:transition-none"
										style={{
											transitionDuration: "var(--motion-fade-up)",
											transitionTimingFunction: "var(--motion-ease-settle)",
											transitionDelay: `${staggerDelay(index) * 1000}ms`,
										}}
									/>
								))}
							</div>
						</Row>
					</Section>
				</div>
				<Section title="Springs">
					{Object.entries(spring).map(([name, s]) => (
						<Row
							key={name}
							name={`spring.${name}`}
							value={`stiffness ${s.stiffness} · damping ${s.damping}`}
						>
							<span className="font-mono text-label text-muted-foreground">
								--motion-spring-{name}-stiffness, --motion-spring-{name}-damping
							</span>
						</Row>
					))}
				</Section>
			</div>
		);
	},
};

/**
 * Press and hold. Under Kaizen a button sinks to its press scale and a card
 * that acts on a press to its own; other brands keep scale 1. Pointer down is
 * the replay: the motion runner holds it, then releases off the target so
 * nothing fires.
 */
export const PressFeedback: Story = {
	render: () => (
		<div className="flex flex-col items-start gap-6">
			<Button>Save changes</Button>
			<Card
				role="button"
				tabIndex={0}
				className="min-h-36 w-88 gap-1 p-4 text-left"
			>
				<span className="text-title text-foreground">Nightly retrain</span>
				<span className="text-body text-muted-foreground">
					Watches the training pipeline and flags drift before the next run.
				</span>
			</Card>
			<span className="font-mono text-label text-muted-foreground">
				Kaizen: button {press.button}, card {press.card}
			</span>
		</div>
	),
};

/**
 * The motion runtime loads only where an animated sample needs it: this one
 * imports `motion/react` lazily, beside a plain Button that never pulls it in.
 * It runs on `spring.settle` with no provider around it. Under reduced motion
 * the sample jumps to its target.
 */
const SpringSample = React.lazy(async () => {
	const { motion, useReducedMotion } = await import("motion/react");
	function Sample({ replayed }: { replayed: boolean }) {
		const reduced = useReducedMotion();
		return (
			<motion.div
				data-slot="motion-sample"
				className="size-3 rounded-full bg-primary"
				initial={replayed ? { x: 0 } : false}
				animate={{ x: 244 }}
				transition={reduced ? { duration: 0 } : spring.settle}
			/>
		);
	}
	return { default: Sample };
});

export const DependencyReplay: Story = {
	render: function Render() {
		const { epoch, replay } = useReplay();
		return (
			<div className="flex flex-col gap-8">
				<div>
					<Button onClick={replay}>Replay</Button>
				</div>
				<Section title="Spring">
					<Row
						name="spring.settle"
						value={`motion/react · stiffness ${spring.settle.stiffness} · damping ${spring.settle.damping}`}
					>
						<div className="relative h-3 w-64 shrink-0 rounded-full bg-muted">
							<React.Suspense fallback={null}>
								<SpringSample key={epoch} replayed={epoch > 0} />
							</React.Suspense>
						</div>
					</Row>
				</Section>
			</div>
		);
	},
};

function StoryLink({ entry }: { entry: MotionEntry }) {
	const story = entry.hashi?.story;
	if (!story) return <span className="text-muted-foreground">None</span>;
	return (
		<a
			href={`./?path=/story/${story}`}
			target="_top"
			className="font-mono text-xs text-primary underline-offset-2 hover:underline"
		>
			{story}
		</a>
	);
}

/**
 * Every motion trace the gate replays, with the story that replays it and how
 * it is judged. `motion.mjs` replays each id in normal and reduced motion at
 * 1440 and 400 px against the prototype's recording; ids recorded for this
 * coverage come from the prototype too. Frame fixtures have no recording and
 * are checked for frame pacing only.
 */
export const ReplayCatalog: Story = {
	parameters: { layout: "padded" },
	render: () => (
		<div className="flex max-w-[960px] flex-col gap-8">
			<Section title={`Traces (${Object.keys(traces).length})`}>
				<table className="text-sm">
					<thead className="text-left text-xs text-muted-foreground">
						<tr>
							<th className="py-2 pr-4 font-medium">Trace</th>
							<th className="py-2 pr-4 font-medium">Story</th>
							<th className="py-2 font-medium">Judged on</th>
						</tr>
					</thead>
					<tbody>
						{Object.entries(traces).map(([id, entry]) => (
							<tr key={id} className="border-t border-border align-top">
								<td className="py-2 pr-4">
									<div className="font-mono text-xs">{id}</div>
									{entry.about && (
										<div className="text-xs text-muted-foreground">
											{entry.about}
										</div>
									)}
								</td>
								<td className="py-2 pr-4">
									<StoryLink entry={entry} />
								</td>
								<td className="py-2 text-xs">
									{highNoise.has(id)
										? "Settled frame and probe"
										: "Every frame"}
									{entry.source && " (supplemental trace)"}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</Section>
			<Section title="Frame fixtures">
				<table className="text-sm">
					<tbody>
						{Object.entries(frameFixtures).map(([id, entry]) => (
							<tr key={id} className="border-t border-border align-top">
								<td className="py-2 pr-4">
									<div className="font-mono text-xs">{id}</div>
									<div className="text-xs text-muted-foreground">
										{entry.about}
									</div>
								</td>
								<td className="py-2">
									<StoryLink entry={entry} />
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</Section>
		</div>
	),
};
