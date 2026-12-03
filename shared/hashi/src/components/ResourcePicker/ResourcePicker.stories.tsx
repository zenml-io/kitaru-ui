import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlusIcon } from "lucide-react";
import { expect, fn, screen, waitFor } from "storybook/test";

import { Orb } from "../Orb/Orb";
import { ResourceChecklist, ResourceSelect } from "./ResourcePicker";

const meta = {
	title: "Components/Bots/ResourcePicker",
	component: ResourceChecklist,
	args: { label: "Secrets", options: [], value: [], onChange: () => undefined },
	decorators: [
		(Story) => (
			<div className="w-[408px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof ResourceChecklist>;

export default meta;
type Story = StoryObj<typeof meta>;

const secrets = [
	{ value: "s1", label: "openai" },
	{ value: "s2", label: "github-deploy" },
	{ value: "s3", label: "snowflake-readonly" },
];

/** Paper 05 B2: secrets in merge order */
export const Secrets: Story = {
	render: () => {
		const [value, setValue] = useState(["s1", "s2"]);
		return (
			<ResourceChecklist
				label="Secrets"
				options={secrets}
				value={value}
				onChange={setValue}
				footer={
					<button
						type="button"
						className="flex items-center gap-2 text-body font-medium text-primary-text"
					>
						<PlusIcon aria-hidden className="size-3.5" />
						New secret
					</button>
				}
			/>
		);
	},
	play: async ({ canvas, userEvent }) => {
		const rows = () =>
			canvas.getAllByRole("listitem").map((row) => row.textContent);
		const snowflake = canvas.getByRole("checkbox", {
			name: "snowflake-readonly",
		});
		await userEvent.click(snowflake);
		await expect(snowflake).toBeChecked();
		await expect(rows().slice(0, 3)).toEqual([
			"openai",
			"github-deploy",
			"snowflake-readonly",
		]);
		const handle = canvas.getByRole("button", {
			name: "Move snowflake-readonly",
		});
		handle.focus();
		await userEvent.keyboard("{ArrowUp}");
		await expect(rows().slice(0, 3)).toEqual([
			"openai",
			"snowflake-readonly",
			"github-deploy",
		]);
		// A second press keeps moving the same row
		const openai = canvas.getByRole("button", { name: "Move openai" });
		openai.focus();
		await userEvent.keyboard("{ArrowDown}");
		await expect(openai).toHaveFocus();
		await userEvent.keyboard("{ArrowDown}");
		await expect(rows().slice(0, 3)).toEqual([
			"snowflake-readonly",
			"github-deploy",
			"openai",
		]);
		// Unchecking moves the row out of the chosen group
		const github = canvas.getByRole("checkbox", { name: "github-deploy" });
		await userEvent.click(github);
		await expect(github).not.toBeChecked();
		await expect(github).toHaveFocus();
	},
};

/** Not drawn in Paper: a chosen secret that was deleted stays in the value, unseen, and arrows skip it */
export const DeletedSecret: Story = {
	render: () => {
		const [value, setValue] = useState(["s1", "deleted", "s2"]);
		return (
			<ResourceChecklist
				label="Secrets"
				options={secrets}
				value={value}
				onChange={setValue}
			/>
		);
	},
	play: async ({ canvas, userEvent }) => {
		canvas.getByRole("button", { name: "Move openai" }).focus();
		await userEvent.keyboard("{ArrowDown}");
		await expect(
			canvas
				.getAllByRole("listitem")
				.map((row) => row.textContent)
				.slice(0, 2)
		).toEqual(["github-deploy", "openai"]);
	},
};

const environments = [
	{ value: "e1", label: "kitaru-demo", detail: "github.com/acme/kitaru-demo" },
	{ value: "e2", label: "zenml", detail: "github.com/zenml-io/zenml" },
];

/** Paper 05 B2: the environment, its repository under it */
export const Environment: Story = {
	render: () => {
		const [value, setValue] = useState<string | null>("e1");
		return (
			<ResourceSelect
				aria-label="Runs in"
				options={environments}
				value={value}
				onChange={setValue}
			/>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("combobox"));
		await userEvent.click(await screen.findByRole("option", { name: /zenml/ }));
		await expect(canvas.getByRole("combobox")).toHaveTextContent("zenml");
		await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
	},
};

/** Paper 05 B5: the bot, its identifier beside it */
export const Bot: Story = {
	render: () => {
		const [value, setValue] = useState<string | null>("hulk");
		return (
			<ResourceSelect
				aria-label="Bot"
				inline
				options={[
					{
						value: "hulk",
						label: "Hulk",
						detail: "hulk",
						leading: <Orb hue="sage" size={24} />,
					},
					{
						value: "kenji",
						label: "Kenji",
						detail: "kenji",
						leading: <Orb hue="dusk" size={24} />,
					},
				]}
				value={value}
				onChange={setValue}
			/>
		);
	},
};

/** A create row under the secrets: New secret opens the secret form on top */
export const SecretsWithCreate: Story = {
	args: {
		options: secrets,
		value: ["s1"],
		create: { label: "New secret", onSelect: fn() },
	},
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "New secret" }));
		await expect(args.create?.onSelect).toHaveBeenCalledOnce();
	},
};

/** The last menu item makes a new environment and keeps the current choice */
export const EnvironmentWithCreate: Story = {
	render: () => {
		const [value, setValue] = useState<string | null>("e1");
		const [created, setCreated] = useState(0);
		return (
			<>
				<ResourceSelect
					aria-label="Runs in"
					options={environments}
					value={value}
					onChange={setValue}
					create={{
						label: "New environment",
						onSelect: () => setCreated((n) => n + 1),
					}}
				/>
				<output>{created}</output>
			</>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("combobox"));
		await userEvent.click(
			await screen.findByRole("option", { name: /New environment/ })
		);
		await expect(canvas.getByRole("status")).toHaveTextContent("1");
		await expect(canvas.getByRole("combobox")).toHaveTextContent("kitaru-demo");
	},
};
