import type { Meta, StoryObj } from "@storybook/react-vite";

import { ScrollArea, ScrollBar } from "./scroll-area";

const meta: Meta<typeof ScrollArea> = {
	title: "Primitives/ScrollArea",
	component: ScrollArea,
};

export default meta;
type Story = StoryObj<typeof ScrollArea>;

export const Default: Story = {
	args: { className: "border-border h-48 w-80 rounded-md border p-3" },
	render: (args) => (
		<ScrollArea {...args}>
			<div className="space-y-3">
				{Array.from({ length: 20 }, (_, index) => (
					<p key={index} className="text-sm">
						Connector option {index + 1}
					</p>
				))}
			</div>
		</ScrollArea>
	),
};

export const BothAxes: Story = {
	render: () => (
		<ScrollArea className="h-40 w-80 rounded-md border border-border">
			<div className="w-[48rem] p-3 text-sm">
				Long provider configuration values remain accessible in both directions.
			</div>
			<ScrollBar orientation="horizontal" />
		</ScrollArea>
	),
};
