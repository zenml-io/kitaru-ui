import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayersIcon } from "lucide-react";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import {
	SetupCard,
	SetupChoices,
	SetupConnected,
	SetupConnection,
	SetupField,
	SetupInput,
	SetupInset,
	SetupStep,
} from "./SetupCard";

const meta = {
	title: "Components/SetupCard",
	component: SetupCard,
	args: {
		label: "Set up a bot",
		back: { label: "Home", onClick: fn() },
		children: null,
	},
} satisfies Meta<typeof SetupCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Name: Story = {
	render: (args) => (
		<SetupCard {...args}>
			<SetupStep
				state="current"
				title="Name your bot"
				action={<Button size="sm">Continue</Button>}
			>
				<SetupInset>
					<SetupField label="Name" trailing="atlas">
						{(id) => <SetupInput id={id} defaultValue="Atlas" />}
					</SetupField>
					<SetupField label="Description">
						{(id) => (
							<SetupInput
								id={id}
								placeholder="Reads traces, runs experiments, and opens PRs."
							/>
						)}
					</SetupField>
				</SetupInset>
			</SetupStep>
			<SetupStep state="next" title="Connect" />
			<SetupStep state="next" title="Environment" />
			<SetupStep state="next" title="First question" />
		</SetupCard>
	),
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Home" }));
		await expect(args.back?.onClick).toHaveBeenCalledOnce();
		await expect(canvas.getByLabelText("Name")).toHaveValue("Atlas");
	},
};

/** A long name on a phone: the slug is cut short, so the input keeps room for the name and its caret */
export const LongNameNarrow: Story = {
	render: (args) => (
		<div className="w-90">
			<SetupCard {...args}>
				<SetupStep state="current" title="Name your bot">
					<SetupInset>
						<SetupField
							label="Name"
							trailing={<span className="font-mono">data-quality-checker</span>}
						>
							{(id) => (
								<SetupInput id={id} defaultValue="Data Quality Checker" />
							)}
						</SetupField>
					</SetupInset>
				</SetupStep>
			</SetupCard>
		</div>
	),
	play: async ({ canvas, userEvent }) => {
		const input = canvas.getByLabelText("Name");
		await expect(input.getBoundingClientRect().width).toBeGreaterThanOrEqual(
			96
		);
		await userEvent.type(input, "s");
		await expect(input).toHaveValue("Data Quality Checkers");
	},
};

export const Connect: Story = {
	render: (args) => (
		<SetupCard {...args}>
			<SetupStep
				state="done"
				title="Atlas"
				meta="Reads traces, runs experiments, and opens PRs."
			/>
			<SetupStep
				state="current"
				title="Connect"
				action={<Button size="sm">Continue</Button>}
			>
				<SetupInset>
					<SetupConnection
						icon={<LayersIcon size={16} />}
						name="ZenML Pro"
						detail={
							<>
								3 workspaces as <span className="font-mono">atlas-bot</span>
							</>
						}
						action={<SetupConnected label="Connected" />}
					/>
					<SetupConnection
						icon={<LayersIcon size={16} />}
						name="GitHub"
						detail="Mention Atlas on issues and pull requests"
						action={
							<Button size="xs" variant="outline">
								Connect
							</Button>
						}
					/>
				</SetupInset>
			</SetupStep>
			<SetupStep state="next" title="Environment" />
		</SetupCard>
	),
};

function Choices() {
	const [value, setValue] = useState("failed");
	return (
		<SetupChoices
			label="First question"
			value={value}
			onChange={setValue}
			choices={[
				{ value: "failed", label: "Failed runs in the last 7 days" },
				{ value: "cost", label: "Find my most expensive pipeline" },
			]}
		/>
	);
}

/** Choices with a quieter detail, as the environment step lists an org's environments and their repositories */
export const EnvironmentChoices: Story = {
	render: function Render(args) {
		const [value, setValue] = useState("zenml");
		return (
			<SetupCard {...args}>
				<SetupStep
					state="current"
					title="Environment"
					sub="Each chat runs in its own sandbox, built from this environment."
				>
					<SetupChoices
						label="Environment"
						value={value}
						onChange={setValue}
						choices={[
							{ value: "zenml", label: "zenml", detail: "zenml-io/zenml" },
							{
								value: "kitaru-demo",
								label: "kitaru-demo",
								detail: "acme/kitaru-demo",
							},
							{ value: "new", label: "New environment" },
						]}
					/>
				</SetupStep>
			</SetupCard>
		);
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByText("acme/kitaru-demo")).toBeVisible();
		await expect(canvas.getByRole("radio", { name: /^zenml/ })).toBeChecked();
	},
};

export const FirstQuestion: Story = {
	render: (args) => (
		<SetupCard {...args}>
			<SetupStep
				state="current"
				title="What should Atlas check first?"
				sub="Pick one to start, you can add more later."
			>
				<Choices />
			</SetupStep>
		</SetupCard>
	),
	play: async ({ canvas, userEvent }) => {
		const cost = canvas.getByRole("radio", {
			name: "Find my most expensive pipeline",
		});
		await userEvent.click(cost);
		await expect(cost).toBeChecked();
	},
};
