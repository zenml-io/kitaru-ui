import type { Meta, StoryObj } from "@storybook/react-vite";
import { CloudIcon } from "lucide-react";
import { useState } from "react";
import { expect } from "storybook/test";

import { ProviderCard, ProviderCardGroup } from "./ProviderCard";

const providers = [
	{ id: "aws", title: "AWS", description: "S3, ECR and SageMaker" },
	{
		id: "gcp",
		title: "GCP",
		description: "GCS, Artifact Registry and Vertex AI",
	},
	{
		id: "azure",
		title: "Azure",
		description: "Blob Storage, ACR and Azure ML",
	},
];

const meta = {
	title: "Components/ProviderCard",
	component: ProviderCard,
	args: {
		icon: <CloudIcon />,
		title: "AWS",
		description: "S3, ECR and SageMaker",
		selected: false,
		onSelect: () => {},
	},
} satisfies Meta<typeof ProviderCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Selected: Story = { args: { selected: true } };

export const Group: Story = {
	render: () => {
		const [value, setValue] = useState("aws");
		return (
			<ProviderCardGroup
				label="Cloud"
				className="grid w-[560px] grid-cols-3 gap-3"
			>
				{providers.map((provider) => (
					<ProviderCard
						key={provider.id}
						icon={<CloudIcon />}
						title={provider.title}
						description={provider.description}
						selected={value === provider.id}
						onSelect={() => setValue(provider.id)}
					/>
				))}
			</ProviderCardGroup>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("radio", { name: /GCP/ }));
		await expect(canvas.getByRole("radio", { name: /GCP/ })).toBeChecked();
		await expect(canvas.getByRole("radio", { name: /AWS/ })).not.toBeChecked();
		// One tab stop on the pick; the arrows move it
		await expect(canvas.getByRole("radio", { name: /AWS/ })).toHaveAttribute(
			"tabindex",
			"-1"
		);
		await userEvent.keyboard("{ArrowRight}");
		await expect(canvas.getByRole("radio", { name: /Azure/ })).toBeChecked();
		await expect(canvas.getByRole("radio", { name: /Azure/ })).toHaveFocus();
		await userEvent.keyboard("{Home}");
		await expect(canvas.getByRole("radio", { name: /AWS/ })).toBeChecked();
	},
};
