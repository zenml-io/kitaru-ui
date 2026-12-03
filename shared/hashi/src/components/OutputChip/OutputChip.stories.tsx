import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { OutputChip, OutputChips } from "./OutputChip";

const meta = {
	title: "Components/Dock/OutputChip",
	component: OutputChip,
	args: { kind: "commands", label: "3 commands", onClick: fn() },
} satisfies Meta<typeof OutputChip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The three chips under a reply (Paper 07 B5) */
export const Reply: Story = {
	render: (args) => (
		<OutputChips aria-label="Outputs from this reply">
			<li>
				<OutputChip
					{...args}
					kind="changes"
					label="1 file changed"
					diff={{ added: 9, removed: 2 }}
				/>
			</li>
			<li>
				<OutputChip {...args} kind="commands" label="3 commands" />
			</li>
			<li>
				<OutputChip {...args} kind="screens" label="2 screenshots" />
			</li>
		</OutputChips>
	),
	play: async ({ canvas, args, userEvent }) => {
		const chip = canvas.getByRole("button", { name: /3 commands/ });
		await userEvent.click(chip);
		await expect(args.onClick).toHaveBeenCalledOnce();
		await expect(
			canvas.getByRole("button", { name: /1 file changed/ })
		).toHaveTextContent("9 lines added, 2 removed");
	},
};

export const Commands: Story = {};
