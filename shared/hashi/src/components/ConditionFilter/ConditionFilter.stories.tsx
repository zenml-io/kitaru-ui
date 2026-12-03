import { useState } from "react";
import { Button } from "@zenml/hashi/primitives/button";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	CircleDotIcon,
	CoinsIcon,
	GitBranchIcon,
	LayersIcon,
	TypeIcon,
} from "lucide-react";
import { expect, within } from "storybook/test";

import {
	ConditionFilter,
	type Condition,
	type ConditionConnectors,
	type ConditionField,
	type ConditionFilterProps,
} from "./ConditionFilter";

const is = { id: "is", label: "is" };
const isNot = { id: "is not", label: "is not" };
const anyOf = { id: "is any of", label: "is any of", multiple: true };
const icon = "size-3.5";

/** Kitaru sessions: rows join with and/or, so the filter is an OR of AND-groups */
const SESSION_FIELDS: ConditionField[] = [
	{
		id: "status",
		label: "status",
		icon: <CircleDotIcon className={icon} />,
		operators: [is, isNot, anyOf],
		options: [
			{ value: "in_progress", label: "in progress" },
			{ value: "completed", label: "completed" },
			{ value: "failed", label: "failed" },
		],
	},
	{
		id: "origin",
		label: "origin",
		icon: <GitBranchIcon className={icon} />,
		operators: [is, isNot, anyOf],
		options: [
			{ value: "recorded", label: "recorded" },
			{ value: "replay", label: "replay" },
			{ value: "imported", label: "imported" },
		],
	},
	{
		id: "cost",
		label: "cost",
		icon: <CoinsIcon className={icon} />,
		operators: [
			{ id: "<", label: "<" },
			{ id: ">=", label: ">=" },
		],
		placeholder: "0.05",
		numeric: true,
	},
];

/** ZenML runs: one logical operator for every row, each field once */
const RUN_FIELDS: ConditionField[] = [
	{
		id: "status",
		label: "Status",
		icon: <CircleDotIcon className={icon} />,
		operators: [is, anyOf],
		options: [
			{ value: "running", label: "Running" },
			{ value: "failed", label: "Failed" },
			{ value: "completed", label: "Completed" },
		],
	},
	{
		id: "stack",
		label: "Stack",
		icon: <LayersIcon className={icon} />,
		operators: [is],
		options: [{ value: "gcp-prod", label: "gcp-prod" }],
	},
	{
		id: "name",
		label: "Name",
		icon: <TypeIcon className={icon} />,
		operators: [{ id: "contains", label: "contains" }],
		placeholder: "forecast",
	},
];

function Toolbar({
	fields,
	connectors,
	initial,
	renderValue,
}: {
	fields: ConditionField[];
	connectors: ConditionConnectors;
	initial: Condition[];
	renderValue?: ConditionFilterProps["renderValue"];
}) {
	const [conditions, setConditions] = useState(initial);
	return (
		<div className="@container flex h-13 w-[60rem] items-center gap-2">
			<ConditionFilter
				renderValue={renderValue}
				fields={fields}
				conditions={conditions}
				onApply={setConditions}
				connectors={connectors}
			/>
		</div>
	);
}

const meta = {
	title: "Components/ConditionFilter",
	component: Toolbar,
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Empty, the filter opens on Notion's field list; a pick starts the first rule */
export const Empty: Story = {
	args: { fields: SESSION_FIELDS, connectors: "row", initial: [] },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		const body = within(document.body);
		await userEvent.type(
			body.getByRole("combobox", { name: "Filter by…" }),
			"ori"
		);
		await userEvent.keyboard("{Enter}");
		await expect(body.getByText("Where")).toBeVisible();
		await expect(
			body.getByRole("combobox", { name: "Field" })
		).toHaveTextContent("origin");
	},
};

export const OneRule: Story = {
	args: {
		fields: SESSION_FIELDS,
		connectors: "row",
		initial: [
			{
				connector: "and",
				field: "status",
				operator: "is not",
				values: ["completed"],
			},
		],
	},
	play: async ({ canvas, userEvent }) => {
		const trigger = canvas.getByRole("button", {
			name: /status is not completed/,
		});
		await userEvent.click(trigger);
		await userEvent.click(
			within(document.body).getByRole("button", { name: "Delete filter" })
		);
		await expect(canvas.getByRole("button", { name: "Filter" })).toBeVisible();
	},
};

export const SingleConnector: Story = {
	args: {
		fields: RUN_FIELDS,
		connectors: "single",
		initial: [
			{
				connector: "and",
				field: "status",
				operator: "is any of",
				values: ["running", "failed"],
			},
			{
				connector: "and",
				field: "stack",
				operator: "is",
				values: ["gcp-prod"],
			},
		],
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("button", { name: /2 rules/ })).toBeVisible();
	},
};

/** ZenML's value kinds: no value, a date range, and a keyed metadata rule */
export const ValueKinds: Story = {
	args: {
		fields: [
			{
				id: "tags",
				label: "Tag",
				operators: [
					{ id: "is", label: "is", typed: true },
					{ id: "is empty", label: "is empty", valueless: true },
				],
			},
			{
				id: "created",
				label: "Created",
				date: true,
				operators: [{ id: "between", label: "between", range: true }],
			},
			{
				id: "run_metadata",
				label: "Metadata",
				keyed: { label: "Key" },
				operators: [{ id: "is", label: "is" }],
			},
		],
		connectors: "single",
		initial: [
			{ connector: "and", field: "tags", operator: "is empty", values: [] },
			{
				connector: "and",
				field: "created",
				operator: "between",
				values: ["2026-10-01", "2026-10-08"],
			},
			{
				connector: "and",
				field: "run_metadata",
				key: "accuracy",
				operator: "is",
				values: ["0.93"],
			},
		],
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: /3 rules/ }));
		const body = within(document.body);
		await expect(body.getByLabelText("From")).toHaveValue("2026-10-01");
		await expect(body.getByRole("textbox", { name: "Key" })).toHaveValue(
			"accuracy"
		);
	},
};

export const ValueSuggestions: Story = {
	args: {
		fields: [
			{ id: "name", label: "Name", operators: [{ id: "equals", label: "is" }] },
		],
		connectors: "single",
		initial: [
			{
				field: "name",
				operator: "equals",
				values: ["training"],
				connector: "and",
			},
		],
		renderValue: ({ condition, onChange, defaultControl }) => (
			<span className="flex min-w-0 flex-1 items-center gap-1">
				{defaultControl}
				<Button
					size="sm"
					variant="outline"
					onClick={() => onChange({ ...condition, values: ["production"] })}
				>
					Use production
				</Button>
			</span>
		),
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: /Name is training/ })
		);
		const body = within(document.body);
		await expect(body.getByRole("textbox", { name: "Value" })).toHaveValue(
			"training"
		);
		await userEvent.click(body.getByRole("button", { name: "Use production" }));
		await expect(
			canvas.getByRole("button", { name: /Name is production/ })
		).toBeVisible();
		await userEvent.clear(body.getByRole("textbox", { name: "Value" }));
		await userEvent.type(
			body.getByRole("textbox", { name: "Value" }),
			"manual"
		);
		await expect(
			canvas.getByRole("button", { name: /Name is manual/ })
		).toBeVisible();
	},
};
