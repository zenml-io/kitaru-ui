import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DateTimePicker } from "./DateTimePicker";

/**
 * `DateTimePicker` edits a datetime-local wall time ("2026-12-31T23:59")
 * through a Popover holding the Calendar and a 24h time field. Paper R7.2
 * (New trigger, end date picker) is the source; the Figma build is pending.
 */
const meta = {
	title: "Components/DateTimePicker",
	component: DateTimePicker,
	args: {
		value: "",
		onChange: () => undefined,
		"aria-label": "End date time",
	},
	decorators: [
		(Story) => (
			<div className="w-[220px]">
				<Story />
			</div>
		),
	],
	render: (args) => {
		const [value, setValue] = useState(args.value);
		return <DateTimePicker {...args} value={value} onChange={setValue} />;
	},
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

/** Paper R7.1 TKB-0 */
export const Value: Story = {
	args: { value: "2026-12-31T23:59" },
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Dec 31, 2026, 23:59")).toBeVisible();
	},
};

export const Disabled: Story = {
	args: { value: "2026-12-31T23:59", disabled: true },
};

/** Paper R7.2 TUW-0. Kept in its own iframe so the portalled popup is captured. */
export const Open: Story = {
	args: { value: "2026-12-31T23:59", defaultOpen: true },
	parameters: { docs: { story: { inline: false, iframeHeight: 420 } } },
};
