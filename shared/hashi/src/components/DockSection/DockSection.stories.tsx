import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DiffCount } from "../DiffCount/DiffCount";
import { DockSection, DockSectionCount } from "./DockSection";

const meta = {
	title: "Components/Dock/DockSection",
	component: DockSection,
	decorators: [
		(Story) => (
			<div className="w-[300px] overflow-clip rounded-xl border border-border bg-card">
				<Story />
			</div>
		),
	],
	args: {
		title: "Outputs",
		meta: <DockSectionCount value={7} />,
		children: <p className="text-body text-muted-foreground">Seven outputs</p>,
	},
} satisfies Meta<typeof DockSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Folded: Story = {
	play: async ({ canvas, userEvent }) => {
		const head = canvas.getByRole("button", { name: /Outputs/ });
		await expect(head).toHaveAttribute("aria-expanded", "false");
		await userEvent.click(head);
		await expect(head).toHaveAttribute("aria-expanded", "true");
		await expect(await canvas.findByText("Seven outputs")).toBeVisible();
	},
};

export const Open: Story = { args: { defaultOpen: true } };

/** Three sections in a card, as the outputs card stacks them */
export const Stacked: Story = {
	render: () => (
		<>
			<DockSection
				title="Changes"
				meta={<DiffCount added={9} removed={2} />}
				defaultOpen
			>
				<p className="text-body text-muted-foreground">PR #412</p>
			</DockSection>
			<DockSection title="Outputs" meta={<DockSectionCount value={7} />}>
				<p className="text-body text-muted-foreground">Seven outputs</p>
			</DockSection>
			<DockSection title="Commands" meta={<DockSectionCount value={3} live />}>
				<p className="text-body text-muted-foreground">Three commands</p>
			</DockSection>
		</>
	),
};
