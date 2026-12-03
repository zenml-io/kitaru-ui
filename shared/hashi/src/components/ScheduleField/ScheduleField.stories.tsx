import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ScheduleField, type ScheduleDraft } from "./ScheduleField";

const zones = [
	{ value: "UTC", label: "UTC" },
	{ value: "Europe/Berlin", label: "Europe/Berlin" },
	{ value: "America/New_York", label: "America/New_York" },
];

const daily: ScheduleDraft = {
	mode: "daily",
	every: 15,
	time: "06:00",
	days: [],
	cron: "0 6 * * *",
	timeZone: "UTC",
};

const meta = {
	title: "Components/Bots/ScheduleField",
	component: ScheduleField,
	args: {
		label: "Schedule",
		value: daily,
		onChange: () => undefined,
		timeZones: zones,
	},
	decorators: [
		(Story) => (
			<div className="w-[408px]">
				<Story />
			</div>
		),
	],
	render: (args) => {
		const [value, setValue] = useState(args.value);
		const error =
			value.mode === "days" && value.days.length === 0
				? "Pick at least one day"
				: null;
		return (
			<ScheduleField
				{...args}
				value={value}
				onChange={setValue}
				error={error}
			/>
		);
	},
} satisfies Meta<typeof ScheduleField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 05 B5 */
export const Daily: Story = {
	args: { next: "Tue 06:00 UTC", cron: "0 6 * * *", zone: "UTC" },
};

/** Paper 05 B5b: Days with none picked */
export const NoDays: Story = {
	args: { value: { ...daily, mode: "days" } },
	play: async ({ canvas, userEvent }) => {
		await expect(canvas.getByRole("alert")).toHaveTextContent(
			"Pick at least one day"
		);
		await userEvent.click(canvas.getByRole("button", { name: "Mon" }));
		await expect(canvas.getByRole("button", { name: "Mon" })).toHaveAttribute(
			"aria-pressed",
			"true"
		);
		await expect(canvas.queryByRole("alert")).toBeNull();
	},
};

/** Not drawn in Paper: every N minutes */
export const Minutes: Story = {
	args: {
		value: { ...daily, mode: "minutes", every: 45 },
		cron: "*/45 * * * *",
		zone: "UTC",
	},
	play: async ({ canvas, userEvent }) => {
		// 45 is past the hours maximum, so switching to Hours brings it down to 23
		await userEvent.click(canvas.getByRole("radio", { name: "Hours" }));
		await expect(canvas.getByRole("spinbutton")).toHaveValue(23);
	},
};

/** Not drawn in Paper: a cron typed in */
export const Custom: Story = {
	args: {
		value: { ...daily, mode: "custom", cron: "0 6 * * 1-5" },
		cron: "0 6 * * 1-5",
		zone: "UTC",
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("radio", { name: "Hours" }));
		await expect(canvas.getByRole("spinbutton")).toBeInTheDocument();
	},
};
