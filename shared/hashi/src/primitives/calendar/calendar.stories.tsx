import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Calendar } from "./calendar";

/**
 * `Calendar` is shadcn's calendar on react-day-picker: one month from
 * Monday, ghost prev and next buttons, outside days faint and the selected
 * day in primary. DateTimePicker composes it; the Figma build is pending.
 */
const meta: Meta<typeof Calendar> = {
	title: "Primitives/Calendar",
	component: Calendar,
	decorators: [
		(Story) => (
			<div className="w-[236px]">
				<Story />
			</div>
		),
	],
};

export default meta;
type Story = StoryObj<typeof Calendar>;

export const Default: Story = {
	render: () => {
		const [selected, setSelected] = useState<Date | undefined>(
			new Date(2026, 11, 31)
		);
		return (
			<Calendar
				mode="single"
				selected={selected}
				onSelect={setSelected}
				defaultMonth={new Date(2026, 11, 1)}
			/>
		);
	},
};
