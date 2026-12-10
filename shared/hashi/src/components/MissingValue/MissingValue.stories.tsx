import type { Meta, StoryObj } from "@storybook/react-vite";

import { MissingValue } from "./MissingValue";

const meta = {
	title: "Components/MissingValue",
	component: MissingValue,
	parameters: { layout: "padded" },
} satisfies Meta<typeof MissingValue>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
