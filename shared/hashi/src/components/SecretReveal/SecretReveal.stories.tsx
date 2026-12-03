import type { Meta, StoryObj } from "@storybook/react-vite";

import { SecretReveal } from "./SecretReveal";

const meta = {
	title: "Components/SecretReveal",
	component: SecretReveal,
	args: {
		message: "Copy ci-laptop now. You won't see it again.",
		value: "ZENPAT_7c1f0b9e4a2d48f6b3e5a9c0d17e82f4",
	},
	decorators: [
		(Story) => (
			<div className="w-[640px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof SecretReveal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ServiceAccountKey: Story = {
	args: {
		message: "Copy the key for ci-runner now. You won't see it again.",
		value: "ZENSAK_2e9d71a0c4b3485f9a6e1d05bc7f3a28",
	},
};

export const KaizenToken: Story = {
	decorators: [
		(Story) => (
			<div data-crop="reveal" className="w-[758px]">
				<Story />
			</div>
		),
	],
	parameters: { docs: { story: { inline: false, iframeHeight: 120 } } },
};
