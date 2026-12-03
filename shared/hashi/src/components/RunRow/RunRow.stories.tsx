import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { StatusPill } from "../StatusPill/StatusPill";
import { RunDay, RunList, RunRow } from "./RunRow";

const meta = {
	title: "Components/Bots/RunRow",
	component: RunRow,
	args: { tone: "settled", time: "06:00", outcome: "" },
	decorators: [
		(Story) => (
			<div className="w-[720px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof RunRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const onOpen = fn();

/** Paper 05 B4: runs by day */
export const Runs: Story = {
	render: () => (
		<RunList>
			<RunDay label="Today">
				<RunRow
					tone="attention"
					time="06:00"
					outcome="Found 8 refunds issued after a failed policy lookup"
					onOpen={onOpen}
				/>
			</RunDay>
			<RunDay label="Yesterday">
				<RunRow
					tone="settled"
					time="06:00"
					outcome="Nothing new in 214 sessions"
					status={<StatusPill label="Done" tone="neutral" done />}
					onOpen={fn()}
				/>
			</RunDay>
			<RunDay label="Sunday, Oct 4">
				<RunRow
					tone="failed"
					time="06:00"
					outcome="Couldn't reach Kitaru: connection timed out after 30s"
					status={<StatusPill label="Failed" tone="error" />}
				/>
			</RunDay>
			<RunDay label="Saturday, Oct 3">
				<RunRow
					tone="working"
					time="06:00"
					outcome="Checking for drift now"
					status={<StatusPill label="Working" tone="neutral" />}
					onOpen={fn()}
				/>
			</RunDay>
		</RunList>
	),
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: /Found 8 refunds/ })
		);
		await expect(onOpen).toHaveBeenCalledOnce();
	},
};
