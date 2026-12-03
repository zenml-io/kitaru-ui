import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { DiffCount } from "../DiffCount/DiffCount";
import { OutputRow, type OutputKind } from "./OutputRow";

const onClick = fn();

const meta = {
	title: "Components/Dock/OutputRow",
	component: OutputRow,
	decorators: [
		(Story) => (
			<div className="flex w-[406px] flex-col gap-1 bg-card p-4">
				<Story />
			</div>
		),
	],
	args: {
		kind: "text",
		title: "Policy lookup summary",
		meta: "09:02",
		onClick,
	},
} satisfies Meta<typeof OutputRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: /Policy lookup summary/ })
		);
		await expect(onClick).toHaveBeenCalled();
	},
};

const outputs: [OutputKind, string, string, boolean?][] = [
	["text", "Policy lookup summary", "09:02"],
	["task", "Escalate 8 refunds to support", "09:03"],
	["categorical", "Refunds without a policy match", "09:04"],
	["binned", "Refund amounts by bucket", "09:05"],
	["code_change", "returns_agent/agent.py", "09:07", true],
	["comparison", "Before and after the fix", "09:09"],
	["link", "PR #412", "09:12"],
];

/** The Outputs list in the docked panel, with the open output selected (Paper 07 C8) */
export const List: Story = {
	render: () => (
		<>
			{outputs.map(([kind, title, time, mono]) => (
				<OutputRow
					key={title}
					kind={kind}
					title={title}
					meta={time}
					mono={mono}
					selected={mono}
				/>
			))}
		</>
	),
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: /returns_agent/ })
		).toHaveAttribute("aria-current", "true");
	},
};

/** The Changes section of the card (Paper 07 A2) */
export const Tiles: Story = {
	decorators: [
		(Story) => (
			<div className="flex w-[300px] flex-col gap-1 bg-card px-4">
				<Story />
			</div>
		),
	],
	render: () => (
		<>
			<OutputRow
				variant="tile"
				kind="pull_request"
				title="PR #412"
				meta={
					<>
						<DiffCount added={9} removed={2} />
						<span>· 1 file</span>
					</>
				}
			/>
			<OutputRow
				variant="tile"
				kind="code_change"
				title="returns_agent/agent.py"
				mono
				meta={<DiffCount added={9} removed={2} />}
			/>
		</>
	),
};
