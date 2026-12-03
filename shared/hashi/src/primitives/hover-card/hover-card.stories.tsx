import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../button/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

/**
 * `HoverCard` is the Base UI preview card on the popover's surface. It opens
 * on hover or keyboard focus after a short wait and never on click, so its
 * trigger keeps its own action. Its surface is the popover's, so it maps to
 * the Popover node in Figma.
 */
const meta: Meta<typeof HoverCardContent> = {
	title: "Primitives/HoverCard",
	component: HoverCardContent,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=1156-5",
		},
	},
};

export default meta;
type Story = StoryObj<typeof HoverCardContent>;

// Hover or focus the trigger; a click does nothing to the card.
export const Default: Story = {
	render: () => (
		<HoverCard>
			<HoverCardTrigger render={<Button variant="outline" />}>
				barts-bot
			</HoverCardTrigger>
			<HoverCardContent align="start">
				<p className="text-sm text-foreground">
					Answers questions about our pipelines, runs and stacks.
				</p>
			</HoverCardContent>
		</HoverCard>
	),
};

// Rendered open so the portalled card is captured.
export const Open: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 240 } } },
	render: () => (
		<HoverCard defaultOpen>
			<HoverCardTrigger render={<Button variant="outline" />}>
				barts-bot
			</HoverCardTrigger>
			<HoverCardContent align="start">
				<p className="text-sm text-foreground">
					Answers questions about our pipelines, runs and stacks.
				</p>
			</HoverCardContent>
		</HoverCard>
	),
};
