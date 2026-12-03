import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import {
	SegmentedChoice,
	type SegmentedChoiceOption,
} from "./segmented-choice";

// The tones the annotation round settled on. `Problematic` is warning and never
// destructive: a person saying the output is wrong is not a system error. And
// `Uncertain` is neutral, because it means defer rather than half marks, so a
// third colour would make it read as a third point on a scale.
const STATUS_OPTIONS: SegmentedChoiceOption[] = [
	{ value: "acceptable", label: "Acceptable", tone: "success" },
	{ value: "problematic", label: "Problematic", tone: "warning" },
	{ value: "uncertain", label: "Uncertain", tone: "neutral" },
];

// Neither of these is a verdict, so neither carries a tone that claims one.
const ATTACHED_TO_OPTIONS: SegmentedChoiceOption[] = [
	{ value: "step", label: "This step", tone: "neutral" },
	{ value: "session", label: "Whole session", tone: "neutral" },
];

const meta: Meta<typeof SegmentedChoice> = {
	title: "Primitives/SegmentedChoice",
	component: SegmentedChoice,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=1196-83",
		},
	},
	args: {
		label: "Status",
		options: STATUS_OPTIONS,
		value: "problematic",
		helper: "Status is only a filter. What you wrote is the record.",
		size: "default",
	},
	argTypes: {
		size: {
			control: "select",
			options: ["sm", "default"],
		},
		value: {
			control: "select",
			options: ["acceptable", "problematic", "uncertain"],
		},
	},
};

export default meta;
type Story = StoryObj<typeof SegmentedChoice>;

/** Controlled wrapper, so the stories behave like the real control. */
function Demo({
	options,
	initial,
	...rest
}: {
	options: SegmentedChoiceOption[];
	initial: string | null;
	label?: React.ReactNode;
	helper?: React.ReactNode;
	size?: "sm" | "default";
	disabled?: boolean;
	"aria-label"?: string;
}) {
	const [value, setValue] = React.useState<string | null>(initial);
	return (
		<SegmentedChoice
			{...rest}
			options={options}
			value={value}
			onValueChange={setValue}
		/>
	);
}

export const Default: Story = {};

export const Tones: Story = {
	render: () => (
		<div className="flex flex-col gap-6">
			<Demo
				label="Status"
				options={STATUS_OPTIONS}
				initial="acceptable"
				helper="Selected reads success."
			/>
			<Demo
				label="Status"
				options={STATUS_OPTIONS}
				initial="problematic"
				helper="Selected reads warning, not destructive."
			/>
			<Demo
				label="Status"
				options={STATUS_OPTIONS}
				initial="uncertain"
				helper="Selected reads neutral. Defer is not a third verdict."
			/>
			<Demo
				label="Attached to"
				options={ATTACHED_TO_OPTIONS}
				initial="step"
				helper="Neutral on both, because neither is a claim about the output."
			/>
			<Demo
				label="Default tone"
				options={[
					{ value: "a", label: "Primary" },
					{ value: "b", label: "Also primary" },
				]}
				initial="a"
				helper="With no tone given, an option selects primary."
			/>
		</div>
	),
};

/**
 * The reason hover is `secondary` and not `accent`: a hovered unselected
 * segment must not be the same colour as a selected neutral one. Hover the
 * middle segment and compare it with the first.
 */
export const NeutralAgainstHover: Story = {
	render: () => (
		<Demo
			label="Attached to"
			options={[
				{ value: "step", label: "This step", tone: "neutral" },
				{ value: "session", label: "Whole session", tone: "neutral" },
				{ value: "part", label: "Part of a step", tone: "neutral" },
			]}
			initial="step"
			helper="Selected is accent. Hover is secondary, one step lighter."
		/>
	),
};

export const Sizes: Story = {
	render: () => (
		<div className="flex flex-col gap-6">
			<Demo
				label="Default"
				options={ATTACHED_TO_OPTIONS}
				initial="step"
				size="default"
			/>
			<Demo
				label="Small"
				options={ATTACHED_TO_OPTIONS}
				initial="step"
				size="sm"
			/>
		</div>
	),
};

export const TwoSegments: Story = {
	render: () => (
		<Demo
			label="Attached to"
			options={ATTACHED_TO_OPTIONS}
			initial="step"
			helper="Saved against search_docs in 01JZ8H. It travels with the step, not the session."
		/>
	),
};

/** A description line under each label, as New trigger's Type control draws it. */
export const TwoLine: Story = {
	render: () => (
		<Demo
			aria-label="Type"
			options={[
				{
					value: "schedule",
					label: "Schedule",
					description: "Time based trigger",
				},
				{
					value: "event",
					label: "Platform event",
					description: "Event based trigger",
				},
			]}
			initial="schedule"
		/>
	),
};

export const NoSelection: Story = {
	render: () => (
		<Demo
			label="Status"
			options={STATUS_OPTIONS}
			initial={null}
			helper="Nothing chosen yet. Tab lands on the first segment."
		/>
	),
};

export const WithDisabledOption: Story = {
	render: () => (
		<Demo
			label="Attached to"
			options={[
				{ value: "step", label: "This step" },
				{ value: "session", label: "Whole session", disabled: true },
			]}
			initial="step"
			helper="A span selection can only attach to the step that wrote it."
		/>
	),
};

export const Disabled: Story = {
	render: () => (
		<Demo
			label="Status"
			options={STATUS_OPTIONS}
			initial="acceptable"
			disabled
			helper="The whole group is read-only while the review is submitting."
		/>
	),
};

export const WithoutLabel: Story = {
	render: () => (
		<Demo aria-label="Status" options={STATUS_OPTIONS} initial="uncertain" />
	),
};

/** The pair as the annotation composer draws it. */
export const InAComposer: Story = {
	render: () => (
		<div className="flex w-96 flex-col gap-4 rounded-lg border border-border bg-card p-4">
			<div className="flex flex-col gap-1.5">
				<span className="font-mono text-2xs font-medium tracking-wider text-muted-foreground-text uppercase">
					New annotation
				</span>
				<p className="rounded-md bg-secondary px-2.5 py-2 text-xs text-secondary-foreground">
					&ldquo;section 7.4 of our terms&rdquo;
				</p>
			</div>
			<Demo
				label="Attached to"
				options={ATTACHED_TO_OPTIONS}
				initial="step"
				helper="Saved against draft_reply in 01JZ8H. It travels with the step, not the session."
			/>
			<Demo
				label="Status"
				options={STATUS_OPTIONS}
				initial="problematic"
				helper="Status is only a filter. What you wrote is the record."
			/>
		</div>
	),
};

/* Kaizen's bot settings autonomy control and the automation runs
   filter, with their real labels. The narrow pair sits in the 286px column
   the 400px layout gives it, where Act wraps to a second row. */
const AUTONOMY_OPTIONS: SegmentedChoiceOption[] = [
	{ value: "Suggest", label: "Suggest" },
	{ value: "Draft", label: "Draft" },
	{ value: "Act with approval", label: "Act with approval" },
	{ value: "Act", label: "Act" },
];

const RUNS_OPTIONS: SegmentedChoiceOption[] = [
	{ value: "All", label: "All" },
	{ value: "Findings", label: "Findings" },
	{ value: "Failed", label: "Failed" },
];

export const KaizenAutonomy: Story = {
	render: () => (
		<Demo
			aria-label="Autonomy"
			options={AUTONOMY_OPTIONS}
			initial="Act with approval"
		/>
	),
};

export const KaizenAutonomyNarrow: Story = {
	render: () => (
		<div className="w-[286px]">
			<Demo
				aria-label="Autonomy"
				options={AUTONOMY_OPTIONS}
				initial="Act with approval"
			/>
		</div>
	),
};

export const KaizenAutonomyAct: Story = {
	render: () => (
		<Demo aria-label="Autonomy" options={AUTONOMY_OPTIONS} initial="Act" />
	),
};

export const KaizenAutonomyActNarrow: Story = {
	render: () => (
		<div className="w-[286px]">
			<Demo aria-label="Autonomy" options={AUTONOMY_OPTIONS} initial="Act" />
		</div>
	),
};

export const KaizenRunsFilter: Story = {
	render: () => (
		<Demo aria-label="Runs" options={RUNS_OPTIONS} initial="Failed" />
	),
};
