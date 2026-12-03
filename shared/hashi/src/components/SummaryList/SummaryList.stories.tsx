import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { Orb } from "../Orb/Orb";
import { StatusPill } from "../StatusPill/StatusPill";
import { SummaryEmpty, SummaryList, SummaryRow } from "./SummaryList";

const meta = {
	title: "Components/Overview/SummaryList",
	component: SummaryList,
	decorators: [
		(Story) => (
			<div className="w-[780px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof SummaryList>;

export default meta;
type Story = StoryObj<typeof meta>;

const onReply = fn();
const onBot = fn();

/** Paper 02 H1, Needs you: question, mono source line, one action */
export const NeedsYou: Story = {
	render: () => (
		<SummaryList aria-label="Needs you">
			<SummaryRow
				leading={<Orb hue="sage" size={32} />}
				title="Merge PR #412?"
				meta="Hulk · Started by you"
				monoMeta
				trailingWidth="wide"
				trailing={
					<Button variant="outline" size="sm" onClick={onReply}>
						Review
					</Button>
				}
			/>
			<SummaryRow
				leading={<Orb hue="peach" size={32} />}
				title="Publish the 0.85 notes as drafted?"
				meta="Release Notes Writer · Started by you"
				monoMeta
				trailingWidth="wide"
				trailing={
					<>
						<StatusPill label="Waiting on you" tone="attention" />
						<Button variant="outline" size="sm">
							Reply
						</Button>
					</>
				}
			/>
		</SummaryList>
	),
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Review" }));
		await expect(onReply).toHaveBeenCalledOnce();
	},
};

/** Paper 02 H1, Bots: each row opens its bot */
export const Bots: Story = {
	render: () => (
		<SummaryList aria-label="Bots">
			<SummaryRow
				leading={<Orb hue="sage" size={32} />}
				title="Hulk"
				meta="Fix ready for the refund policy lookup"
				trailing={<StatusPill label="Needs you" tone="attention" />}
				onClick={onBot}
			/>
			<SummaryRow
				leading={<Orb hue="teal" size={32} />}
				title="Data Quality Checker"
				meta="Checked 12 tables, all clean"
				trailing={
					<span className="text-label text-muted-foreground">Next 06:00</span>
				}
				onClick={onBot}
			/>
		</SummaryList>
	),
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: /Hulk/ }));
		await expect(onBot).toHaveBeenCalledOnce();
	},
};

/** Paper 02 H3 */
export const Empty: Story = {
	render: () => <SummaryEmpty>Nothing needs you</SummaryEmpty>,
};
