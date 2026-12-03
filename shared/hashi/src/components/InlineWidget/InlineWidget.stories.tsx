import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, FlaskConical } from "lucide-react";
import { expect } from "storybook/test";

import { IconButton } from "../../primitives/icon-button/icon-button";
import {
	INLINE_WIDGET_FULL_SCREEN_CLASS,
	InlineWidget,
	InlineWidgetCollapsible,
	InlineWidgetFacts,
	InlineWidgetFailed,
	InlineWidgetFullScreenIcon,
	InlineWidgetHeaderAction,
	InlineWidgetLoading,
	InlineWidgetMore,
	InlineWidgetStartCollapsed,
	InlineWidgetText,
} from "./InlineWidget";

const header = {
	icon: <FlaskConical aria-hidden />,
	kind: "Experiment",
	title: "Prompt fix vs smaller model",
	meta: "Finished · 42 replays",
	action: (
		<a href="#experiment" className={INLINE_WIDGET_FULL_SCREEN_CLASS}>
			<InlineWidgetFullScreenIcon />
		</a>
	),
};

const facts = [
	{ label: "Benchmark", value: "support-agent benchmark v1" },
	{ label: "Runs on", value: "Your worker · about 6 minutes" },
];

const meta = {
	title: "Components/InlineWidget",
	component: InlineWidget,
	args: header,
	decorators: [
		(Story) => (
			<div className="w-[560px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof InlineWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => (
		<InlineWidget {...args}>
			<InlineWidgetFacts facts={facts} />
			<InlineWidgetMore>2 more evaluations</InlineWidgetMore>
		</InlineWidget>
	),
};

export const Collapsible: Story = {
	render: (args) => (
		<InlineWidgetCollapsible {...args}>
			<InlineWidget {...args}>
				<InlineWidgetFacts facts={facts} />
			</InlineWidget>
		</InlineWidgetCollapsible>
	),
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Collapse Experiment" })
		);
		await expect(canvas.getByText("Benchmark")).not.toBeVisible();
		await userEvent.click(
			canvas.getByRole("button", { name: "Expand Experiment" })
		);
		await expect(canvas.getByText("Benchmark")).toBeVisible();
	},
};

export const StartsCollapsed: Story = {
	render: (args) => (
		<InlineWidgetStartCollapsed value>
			<InlineWidgetCollapsible {...args} meta={undefined}>
				<InlineWidget {...args}>
					<InlineWidgetFacts facts={facts} />
				</InlineWidget>
			</InlineWidgetCollapsible>
		</InlineWidgetStartCollapsed>
	),
};

export const WithSurroundingAction: Story = {
	render: (args) => (
		<InlineWidgetHeaderAction
			action={
				<IconButton
					label="Open in panel"
					size="icon-xs"
					icon={<ArrowRight className="size-3.5" />}
				/>
			}
		>
			<InlineWidget {...args}>
				<InlineWidgetFacts facts={facts} />
			</InlineWidget>
		</InlineWidgetHeaderAction>
	),
};

export const Frameless: Story = {
	render: (args) => (
		<InlineWidget {...args} frameless>
			<InlineWidgetFacts facts={facts} />
		</InlineWidget>
	),
};

export const Loading: Story = {
	render: (args) => (
		<InlineWidget {...args} meta={undefined}>
			<InlineWidgetLoading />
		</InlineWidget>
	),
};

export const Failed: Story = {
	render: (args) => (
		<InlineWidget {...args} meta={undefined}>
			<InlineWidgetFailed
				message="Could not load this experiment"
				onRetry={() => {}}
			/>
		</InlineWidget>
	),
};

export const LongText: Story = {
	render: (args) => (
		<InlineWidget {...args}>
			<InlineWidgetText
				className="px-3 py-3"
				text={Array.from(
					{ length: 12 },
					(_, line) => `Line ${line + 1} of the recorded input.`
				).join("\n")}
			/>
		</InlineWidget>
	),
};
