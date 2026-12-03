import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Orb } from "../Orb/Orb";
import { StatusPill } from "../StatusPill/StatusPill";
import { InboxRow } from "../InboxRow/InboxRow";
import { SummaryList } from "../SummaryList/SummaryList";
import { InboxSection } from "./InboxSection";

const meta = {
	title: "Components/Inbox/InboxSection",
	component: InboxSection,
	args: { title: "Working", count: 2, children: null },
	decorators: [
		(Story) => (
			<div className="flex w-[720px] flex-col gap-4">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof InboxSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const working = (
	<SummaryList>
		<InboxRow
			leading={<Orb hue="cyan" size={32} state="working" />}
			title="Comparing prompt variants on the churn classifier"
			meta="Optimization Bot · started by Weekly cost review · 20m ago"
			status={<StatusPill label="Working" tone="neutral" />}
		/>
		<InboxRow
			leading={<Orb hue="teal" size={32} state="working" />}
			title="Checking last night's training data for drift"
			meta="Data Quality Checker · started by you · 1h ago"
			status={<StatusPill label="Working" tone="neutral" />}
		/>
	</SummaryList>
);

/** Paper 03 I1: the group that needs you leads with a warning dot */
export const NeedsYou: Story = {
	args: {
		title: "Needs you",
		count: 1,
		attention: true,
		children: (
			<SummaryList>
				<InboxRow
					leading={<Orb hue="sage" size={32} />}
					title="Merge the fix for issue_refund"
					meta="Hulk · started by Morning check · 2h ago"
					status={<StatusPill label="Needs you" tone="attention" />}
				/>
			</SummaryList>
		),
	},
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("region", { name: "Needs you" })
		).toBeInTheDocument();
	},
};

export const Open: Story = { args: { children: working } };

/** Paper 03 I3: once nothing needs you, the other groups fold */
export const Collapsed: Story = {
	args: { collapsible: true, defaultOpen: false, children: working },
	play: async ({ canvas, userEvent }) => {
		const head = canvas.getByRole("button", { name: /Working/ });
		await expect(head).toHaveAttribute("aria-expanded", "false");
		await userEvent.click(head);
		await expect(head).toHaveAttribute("aria-expanded", "true");
	},
};

/** Without an authoritative status total, the section shows only its title. */
export const WithoutCount: Story = {
	args: { count: undefined, children: working },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("heading", { name: /^Working$/ })
		).toBeInTheDocument();
	},
};
