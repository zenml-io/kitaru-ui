import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { PermissionGrid } from "./PermissionGrid";
import type { PermissionGridProps } from "./PermissionGrid";

const ACTIONS = ["Read", "Create", "Update", "Delete", "Share"];

const GROUPS: PermissionGridProps["groups"] = [
	{
		id: "pipelines",
		label: "Pipelines and runs",
		rows: [
			{ id: "pipelines", label: "Pipelines" },
			{ id: "pipeline-runs", label: "Pipeline runs" },
			{ id: "run-metadata", label: "Run metadata" },
			{ id: "pipeline-snapshots", label: "Pipeline snapshots" },
			{ id: "pipeline-builds", label: "Pipeline builds" },
			{ id: "deployments", label: "Deployments" },
			{ id: "schedules", label: "Schedules" },
			{ id: "run-templates", label: "Run templates" },
			{ id: "triggers", label: "Triggers" },
			{ id: "trigger-executions", label: "Trigger executions" },
			{ id: "event-sources", label: "Event sources" },
			{ id: "actions", label: "Actions" },
		],
	},
	{
		id: "models",
		label: "Models and artifacts",
		rows: [
			{ id: "models", label: "Models" },
			{
				id: "model-versions",
				label: "Model versions",
				extras: [{ id: "promote", label: "Promote" }],
			},
			{ id: "artifacts", label: "Artifacts" },
			{ id: "artifact-versions", label: "Artifact versions" },
			{ id: "services", label: "Services" },
		],
	},
	{
		id: "infrastructure",
		label: "Infrastructure",
		rows: [
			{ id: "stacks", label: "Stacks" },
			{ id: "stack-components", label: "Stack components" },
			{ id: "flavors", label: "Flavors" },
			{ id: "code-repositories", label: "Code repositories" },
		],
	},
	{
		id: "secrets",
		label: "Secrets and connectors",
		rows: [
			{
				id: "secrets",
				label: "Secrets",
				extras: [{ id: "read-value", label: "Read value" }],
			},
			{
				id: "service-connectors",
				label: "Service connectors",
				extras: [
					{ id: "client", label: "Client" },
					{ id: "read-value", label: "Read value" },
				],
			},
		],
	},
	{
		id: "workspace",
		label: "Workspace and access",
		rows: [
			{ id: "projects", label: "Projects" },
			{ id: "service-accounts", label: "Service accounts" },
			{ id: "tags", label: "Tags", actions: ["Update", "Delete"] },
		],
	},
];

const READ_CREATE_UPDATE = ["Read", "Create", "Update"];

/** The editor reference: broad read, write on pipelines and models, delete on schedules only. */
const EDITOR_VALUE: Record<string, string[]> = {
	pipelines: READ_CREATE_UPDATE,
	"pipeline-runs": READ_CREATE_UPDATE,
	"run-metadata": READ_CREATE_UPDATE,
	"pipeline-snapshots": READ_CREATE_UPDATE,
	"pipeline-builds": READ_CREATE_UPDATE,
	deployments: READ_CREATE_UPDATE,
	schedules: [...READ_CREATE_UPDATE, "Delete"],
	"run-templates": READ_CREATE_UPDATE,
	triggers: READ_CREATE_UPDATE,
	"trigger-executions": ["Read"],
	"event-sources": ["Read"],
	actions: ["Read"],
	models: READ_CREATE_UPDATE,
	"model-versions": READ_CREATE_UPDATE,
	artifacts: READ_CREATE_UPDATE,
	"artifact-versions": READ_CREATE_UPDATE,
	services: ["Read"],
	stacks: ["Read"],
	"stack-components": ["Read"],
	flavors: ["Read"],
	"code-repositories": ["Read"],
	secrets: ["Read"],
	"service-connectors": ["Read"],
	projects: ["Read"],
	"service-accounts": [],
	tags: READ_CREATE_UPDATE,
};

/** The "Churn reviewer" role: reads everything, edits models, promotes versions. */
const CHURN_REVIEWER_VALUE: Record<string, string[]> = {
	pipelines: ["Read"],
	"pipeline-runs": ["Read", "Create"],
	"run-metadata": ["Read"],
	"pipeline-snapshots": ["Read"],
	"pipeline-builds": ["Read"],
	deployments: ["Read"],
	schedules: ["Read"],
	"run-templates": ["Read"],
	triggers: ["Read"],
	"trigger-executions": ["Read"],
	"event-sources": ["Read"],
	actions: ["Read"],
	models: ["Read", "Update"],
	"model-versions": ["Read", "Update", "promote"],
	artifacts: ["Read"],
	"artifact-versions": ["Read"],
	services: ["Read"],
	stacks: ["Read"],
	"stack-components": ["Read"],
	flavors: ["Read"],
	"code-repositories": ["Read"],
	secrets: ["Read"],
	"service-connectors": ["Read"],
	projects: ["Read"],
	"service-accounts": [],
	tags: ["Read", "Create"],
};

/** Holds the value the grid edits, seeded from the story's args. */
function EditableGrid(props: PermissionGridProps) {
	const [value, setValue] = useState(props.value);
	return (
		<PermissionGrid
			{...props}
			value={value}
			onChange={(next) => {
				setValue(next);
				props.onChange?.(next);
			}}
		/>
	);
}

const meta = {
	title: "Components/PermissionGrid",
	component: PermissionGrid,
	decorators: [
		(Story) => (
			<div className="w-[760px]">
				<Story />
			</div>
		),
	],
	args: {
		actions: ACTIONS,
		groups: GROUPS,
		value: EDITOR_VALUE,
		onChange: fn(),
	},
	render: (args) => <EditableGrid {...args} />,
} satisfies Meta<typeof PermissionGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("checkbox", { name: "Delete Pipelines" })
		);
		await expect(args.onChange).toHaveBeenCalledWith(
			expect.objectContaining({ pipelines: [...READ_CREATE_UPDATE, "Delete"] })
		);
		await userEvent.click(
			canvas.getByRole("checkbox", { name: "Promote Model versions" })
		);
		await expect(args.onChange).toHaveBeenLastCalledWith(
			expect.objectContaining({
				"model-versions": [...READ_CREATE_UPDATE, "promote"],
			})
		);
	},
};

export const ReadOnly: Story = {
	args: { value: CHURN_REVIEWER_VALUE, readOnly: true, size: "compact" },
	render: (args) => <PermissionGrid {...args} />,
	decorators: [
		(Story) => (
			<div className="w-[480px]">
				<Story />
			</div>
		),
	],
	play: async ({ canvas }) => {
		await expect(canvas.queryAllByRole("checkbox")).toHaveLength(0);
		await expect(canvas.getByText("Promote")).toBeVisible();
		await expect(canvas.queryByText("Read value")).toBeNull();
	},
};

export const Compact: Story = {
	args: { size: "compact" },
	decorators: [
		(Story) => (
			<div className="w-[480px]">
				<Story />
			</div>
		),
	],
	play: async ({ canvas, userEvent }) => {
		await expect(
			canvas.getByRole("checkbox", { name: "Read Pipelines" })
		).toBeChecked();
		await userEvent.click(
			canvas.getByRole("checkbox", { name: "Delete Pipelines" })
		);
		await expect(
			canvas.getByRole("checkbox", { name: "Delete Pipelines" })
		).toBeChecked();
	},
};

export const CollapsedGroups: Story = {
	args: { defaultCollapsed: GROUPS.map((group) => group.id) },
	play: async ({ canvas, userEvent }) => {
		await expect(canvas.queryByText("Stacks")).toBeNull();
		const toggle = canvas.getByRole("button", { name: "Infrastructure" });
		await expect(toggle).toHaveAttribute("aria-expanded", "false");
		await userEvent.click(toggle);
		await expect(toggle).toHaveAttribute("aria-expanded", "true");
		await expect(canvas.getByText("Stacks")).toBeVisible();
	},
};

export const NoPermissions: Story = {
	args: { value: {} },
};

export const GroupBoxes: Story = {
	args: { defaultCollapsed: ["pipelines", "models", "secrets", "workspace"] },
	play: async ({ canvas, userEvent }) => {
		const groupBox = canvas.getByRole("checkbox", {
			name: "Read all Infrastructure",
		});
		await expect(groupBox).toBeChecked();
		for (const name of [
			"Stacks",
			"Stack components",
			"Flavors",
			"Code repositories",
		]) {
			await userEvent.click(
				canvas.getByRole("checkbox", { name: `Read ${name}` })
			);
		}
		await expect(groupBox).not.toBeChecked();
		await expect(groupBox).not.toBePartiallyChecked();
		await userEvent.click(
			canvas.getByRole("checkbox", { name: "Read Flavors" })
		);
		await expect(groupBox).toBePartiallyChecked();
		await userEvent.click(groupBox);
		await expect(groupBox).toBeChecked();
		await expect(
			canvas.getByRole("checkbox", { name: "Read Stacks" })
		).toBeChecked();
	},
};

export const Composed: Story = {
	render: (args) => (
		<div className="flex flex-col gap-3">
			<div className="flex items-center justify-between">
				<h3 className="text-label font-medium text-muted-foreground">
					Permissions
				</h3>
				<Button size="sm">Save role</Button>
			</div>
			<EditableGrid {...args} value={CHURN_REVIEWER_VALUE} />
		</div>
	),
};

export const KaizenEditor: Story = {
	decorators: [
		(Story) => (
			<div data-crop="grid" className="w-[760px]">
				<Story />
			</div>
		),
	],
	parameters: { docs: { story: { inline: false, iframeHeight: 1170 } } },
};

export const KaizenDrawerReadOnly: Story = {
	args: {
		value: { ...CHURN_REVIEWER_VALUE, secrets: ["Read", "read-value"] },
		readOnly: true,
		size: "compact",
		defaultCollapsed: ["pipelines", "infrastructure", "workspace"],
	},
	render: (args) => <PermissionGrid {...args} />,
	decorators: [
		(Story) => (
			<div data-crop="perm-compact" className="w-[480px] bg-card">
				<Story />
			</div>
		),
	],
	play: async ({ canvas }) => {
		await expect(canvas.queryAllByRole("checkbox")).toHaveLength(0);
		await expect(canvas.getByText("Pipelines and runs")).toBeVisible();
		await expect(canvas.getByText("Read value")).toBeVisible();
	},
};
