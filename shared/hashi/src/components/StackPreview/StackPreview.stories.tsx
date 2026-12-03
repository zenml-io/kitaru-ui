import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	DatabaseIcon,
	KeyRoundIcon,
	PackageIcon,
	SettingsIcon,
} from "lucide-react";

import { StackPreview, type StackPreviewRow } from "./StackPreview";

const rows: StackPreviewRow[] = [
	{
		id: "connector",
		type: "Connector",
		icon: <KeyRoundIcon />,
		value: "IAM role",
		state: "new",
	},
	{
		id: "store",
		type: "Artifact store",
		icon: <DatabaseIcon />,
		value: "S3 bucket",
		state: "new",
	},
	{
		id: "registry",
		type: "Container registry",
		icon: <PackageIcon />,
		value: "ECR repository",
		state: "new",
	},
	{
		id: "orchestrator",
		type: "Orchestrator",
		icon: <SettingsIcon />,
		value: "SageMaker",
		state: "new",
	},
];

const meta = {
	title: "Components/StackPreview",
	component: StackPreview,
	decorators: [
		(Story) => (
			<div className="flex h-[420px] bg-card">
				<Story />
			</div>
		),
	],
	args: { name: "aws-forecast", rows },
} satisfies Meta<typeof StackPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
	args: {
		name: "",
		namePlaceholder: "Set on the next step",
		rows: rows.map((row) => ({ ...row, state: "idle" })),
	},
};

export const Creating: Story = {
	args: {
		rows: rows.map((row, index) => ({
			...row,
			state: index < 2 ? "done" : "loading",
		})),
	},
};

export const Ready: Story = {
	args: { rows: rows.map((row) => ({ ...row, state: "done", mono: true })) },
};

export const Failed: Story = {
	args: {
		rows: rows.map((row, index) => ({
			...row,
			state: index === 2 ? "failed" : "done",
		})),
	},
};

export const ActiveRow: Story = {
	args: {
		rows: [
			{ ...rows[0]!, state: "idle", mono: true, value: "aws-prod" },
			{
				...rows[1]!,
				state: "idle",
				active: true,
				mono: true,
				value: "s3://acme-ml-artifacts",
			},
			{ ...rows[2]!, state: "idle", value: "" },
		],
	},
};

/** A component still being made: its row names it faint until it has a name. */
export const Pending: Story = {
	args: {
		rows: [
			{
				...rows[3]!,
				state: "idle",
				icon: undefined,
				value: "",
				placeholder: "New orchestrator…",
			},
			{ ...rows[1]!, state: "idle", mono: true, value: "gcs-prod" },
		],
	},
};

export const GrowsIn: Story = {
	args: {
		rows: rows.map((row, index) => ({
			...row,
			live: index === rows.length - 1,
		})),
	},
};

/** Editing a stack: each row opens its component, and a row under the list adds a type. */
export const Selectable: Story = {
	args: {
		rows: rows.map((row, index) => ({
			...row,
			mono: true,
			active: index === 0,
			onSelect: () => {},
		})),
		footer: (
			<button
				type="button"
				className="flex h-11 w-full items-center gap-1.5 px-3 text-body font-medium text-keycap"
			>
				Add component type
			</button>
		),
	},
};
