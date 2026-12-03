import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { KeyValueEditor, type KeyValueRow } from "./KeyValueEditor";

const sample: KeyValueRow[] = [
	{ id: "1", key: "tracking_username", value: "mlflow-admin01" },
	{ id: "2", key: "tracking_password", value: "correct-horse-battery" },
];

function Controlled({
	initial,
	...props
}: Omit<React.ComponentProps<typeof KeyValueEditor>, "rows" | "onChange"> & {
	initial: KeyValueRow[];
}) {
	const [rows, setRows] = useState(initial);
	return <KeyValueEditor {...props} rows={rows} onChange={setRows} />;
}

const meta = {
	title: "Components/KeyValueEditor",
	component: KeyValueEditor,
	args: { rows: sample, onChange: () => {}, masked: true },
	render: (args) => <Controlled {...args} initial={args.rows} />,
	decorators: [
		(Story) => (
			<div className="w-[440px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof KeyValueEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = { args: { rows: [] } };

export const Unmasked: Story = { args: { masked: false } };

export const WithWarning: Story = {
	args: {
		rows: [
			{
				...sample[0]!,
				warning: "Breaks {{mlflow_secret.username}} in 1 component",
			},
			sample[1]!,
		],
	},
};

export const Duplicate: Story = {
	args: {
		rows: [
			{ id: "1", key: "tracking_token", value: "ghp_4f9a1c" },
			{ id: "2", key: "tracking_token", value: "ghp_7b20de", isNew: true },
		],
	},
};

export const Interaction: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const [firstValue] = canvas.getAllByLabelText("Value");
		await expect(firstValue).toHaveAttribute("type", "password");
		await userEvent.click(
			canvas.getAllByRole("button", { name: "Show value" })[0]!
		);
		await expect(firstValue).toHaveAttribute("type", "text");

		await userEvent.click(canvas.getByRole("button", { name: "Add key" }));
		const keys = canvas.getAllByLabelText("Key");
		await expect(keys).toHaveLength(3);
		await expect(keys[2]).toHaveFocus();
	},
};

export const KaizenEditKeys: Story = {
	args: {
		rows: [
			{
				id: "1",
				key: "tracking_username",
				value: "mlflow-admin01",
				warning: "Breaks {{mlflow_secret.username}} in 1 component",
			},
			{ id: "2", key: "password", value: "correct-horse-battery" },
			{ id: "3", key: "tracking_token", value: "ghp_4f9a1c7e", isNew: true },
		],
	},
	decorators: [
		(Story) => (
			<div
				data-crop="kv"
				className="flex h-[717px] w-[440px] flex-col bg-card p-5"
			>
				<Story />
			</div>
		),
	],
	parameters: { docs: { story: { inline: false, iframeHeight: 740 } } },
	play: async ({ canvasElement }) => {
		within(canvasElement).getAllByLabelText("Key")[0]!.focus();
	},
};

/** One Show for the whole list (Paper 06 S3b): no per-row eyes */
export const RevealedTogether: Story = {
	args: { revealed: false },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.queryByRole("button", { name: "Show value" })
		).not.toBeInTheDocument();
		await expect(canvas.getAllByLabelText("Value")[0]).toHaveAttribute(
			"type",
			"password"
		);
	},
};
