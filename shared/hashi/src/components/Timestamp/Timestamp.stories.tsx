import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Timestamp } from "./Timestamp";

const MINUTE = 60_000;
const ago = (ms: number) => new Date(Date.now() - ms);
const lastYear = () => {
	const date = new Date();
	date.setFullYear(date.getFullYear() - 1, 9, 22);
	date.setHours(14, 5, 33);
	return date;
};

const meta = {
	title: "Components/Timestamp",
	component: Timestamp,
	parameters: { layout: "padded" },
	args: { value: ago(5 * MINUTE) },
	argTypes: { value: { control: "date" } },
	decorators: [
		(Story) => (
			<span className="text-label">
				<Story />
			</span>
		),
	],
} satisfies Meta<typeof Timestamp>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const time = within(canvasElement).getByText("5 minutes ago");
		await userEvent.hover(time);
		await waitFor(() =>
			expect(
				within(document.body).getByText(
					/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{2}:\d{2}:\d{2}$/
				)
			).toBeVisible()
		);
	},
};

export const Formats: Story = {
	render: () => (
		<div className="flex w-48 flex-col gap-2">
			{[
				ago(10_000),
				ago(12 * MINUTE),
				ago(3 * 60 * MINUTE),
				ago(4 * 24 * 60 * MINUTE),
				lastYear(),
				new Date(Date.now() + 2 * 24 * 60 * MINUTE),
			].map((value) => (
				<Timestamp key={value.getTime()} value={value} />
			))}
		</div>
	),
};

export const ApiString: Story = {
	args: { value: "2025-10-22T14:05:33" },
};

export const Missing: Story = { args: { value: null } };

export const Never: Story = { args: { value: null, never: true } };

export const WithPill: Story = {
	args: {
		value: lastYear(),
		pill: { label: "Expired", tone: "destructive" },
	},
};

export const WithNote: Story = {
	args: {
		value: ago(5 * MINUTE),
		note: "When this record was last modified",
	},
};

export const Truncated: Story = {
	args: { value: lastYear(), className: "w-16" },
};
