import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";
import { PortalProvider } from "@zenml/hashi/primitives/portal-provider";
import { FilterChip } from "@zenml/hashi/components/FilterChip";
import { TableToolbar } from "@zenml/hashi/components/TableToolbar";
import { FilterPopover } from "./FilterPopover";
import type { FilterField } from "./FilterPopover";

const STATUS_OPTIONS = [
	{ value: "running", label: "Running" },
	{ value: "failed", label: "Failed" },
	{ value: "completed", label: "Completed" },
];

const FIELDS: FilterField[] = [
	{ id: "status", label: "Status", options: STATUS_OPTIONS },
	{
		id: "pipeline",
		label: "Pipeline",
		options: [
			{ value: "demand_forecast_eval", label: "demand_forecast_eval" },
			{ value: "orders_forecast_training", label: "orders_forecast_training" },
			{ value: "churn_scoring", label: "churn_scoring" },
		],
	},
	{
		id: "stack",
		label: "Stack",
		options: [
			{ value: "gcp-prod", label: "gcp-prod" },
			{ value: "gcp-staging", label: "gcp-staging" },
		],
	},
];

const RUN_FIELDS: FilterField[] = [
	...FIELDS,
	{
		id: "author",
		label: "Author",
		placeholder: "Anyone",
		options: [
			{ value: "mara", label: "Mara Quinn" },
			{ value: "tomas", label: "Tomas Ruiz" },
		],
	},
	{
		id: "tags",
		label: "Tags",
		options: [
			{ value: "nightly", label: "nightly" },
			{ value: "backfill", label: "backfill" },
		],
	},
	{
		id: "trigger",
		label: "Trigger",
		options: [
			{ value: "manual", label: "Manual" },
			{ value: "schedule", label: "Schedule" },
			{ value: "webhook", label: "Webhook" },
		],
	},
	{
		id: "created",
		label: "Created",
		placeholder: "Any time",
		options: [
			{ value: "24h", label: "Last 24 hours" },
			{ value: "7d", label: "Last 7 days" },
			{ value: "30d", label: "Last 30 days" },
		],
	},
	{
		id: "model",
		label: "Model",
		options: [
			{ value: "demand-forecaster", label: "demand-forecaster" },
			{ value: "churn-classifier", label: "churn-classifier" },
		],
	},
	{
		id: "snapshot",
		label: "Snapshot",
		options: [
			{ value: "nightly-0812", label: "nightly-0812" },
			{ value: "nightly-0811", label: "nightly-0811" },
		],
	},
];

const meta = {
	title: "Components/FilterPopover",
	component: FilterPopover,
	args: {
		fields: FIELDS,
		trigger: <Button variant="outline">Filter</Button>,
		onApply: fn(),
		onClear: fn(),
	},
} satisfies Meta<typeof FilterPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		await userEvent.click(
			await screen.findByRole("combobox", { name: "Status" })
		);
		await userEvent.click(
			await screen.findByRole("option", { name: "Failed" })
		);
		await userEvent.click(screen.getByRole("button", { name: "Apply" }));
		await expect(args.onApply).toHaveBeenCalledWith({ status: "failed" });
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
	},
};

export const WithSelection: Story = {
	args: {
		fields: FIELDS.map((field) =>
			field.id === "stack" ? { ...field, value: "gcp-prod" } : field
		),
	},
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		await expect(
			await screen.findByRole("combobox", { name: "Stack" })
		).toHaveTextContent("gcp-prod");
		await userEvent.click(screen.getByRole("button", { name: "Clear" }));
		await expect(args.onClear).toHaveBeenCalledOnce();
		await expect(
			screen.getByRole("combobox", { name: "Stack" })
		).toHaveTextContent("Any");
	},
};

/** Filters that change while the popover is closed show up when it opens through `open`. */
export const ControlledReopen: Story = {
	render: function Render(args) {
		const [open, setOpen] = useState(false);
		const [stack, setStack] = useState<string | undefined>();
		const fields = FIELDS.map((field) =>
			field.id === "stack" ? { ...field, value: stack } : field
		);
		return (
			<div className="flex gap-2">
				<Button variant="secondary" onClick={() => setStack("gcp-prod")}>
					Apply elsewhere
				</Button>
				<Button variant="secondary" onClick={() => setOpen(true)}>
					Open
				</Button>
				<FilterPopover
					{...args}
					fields={fields}
					open={open}
					onOpenChange={setOpen}
				/>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Apply elsewhere" })
		);
		await userEvent.click(canvas.getByRole("button", { name: "Open" }));
		await expect(
			await screen.findByRole("combobox", { name: "Stack" })
		).toHaveTextContent("gcp-prod");
	},
};

/** Applied values become chips beside the toolbar's Filter control. */
export const Composed: Story = {
	render: function Render(args) {
		const [applied, setApplied] = useState<Record<string, string>>({});
		const chips = args.fields.flatMap((field) => {
			const picked = field.options.find(
				(option) => option.value === applied[field.id]
			);
			return picked
				? [{ id: field.id, label: field.label, value: picked.label }]
				: [];
		});
		const fields = args.fields.map((field) => ({
			...field,
			...(applied[field.id] !== undefined && { value: applied[field.id] }),
		}));
		return (
			<div className="w-[720px] bg-card">
				<TableToolbar view="All runs" modified={chips.length > 0}>
					<FilterPopover
						{...args}
						fields={fields}
						trigger={<Button variant="outline">Edit filters</Button>}
						onApply={setApplied}
						onClear={() => setApplied({})}
					/>
					{chips.map((chip) => (
						<FilterChip
							key={chip.id}
							label={chip.label}
							value={chip.value}
							onRemove={() =>
								setApplied((current) =>
									Object.fromEntries(
										Object.entries(current).filter(([id]) => id !== chip.id)
									)
								)
							}
						/>
					))}
				</TableToolbar>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Edit filters" }));
		await userEvent.click(
			await screen.findByRole("combobox", { name: "Stack" })
		);
		await userEvent.click(
			await screen.findByRole("option", { name: "gcp-prod" })
		);
		await userEvent.click(screen.getByRole("button", { name: "Apply" }));
		await expect(
			await canvas.findByRole("button", { name: "Remove Stack filter" })
		).toBeVisible();
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove Stack filter" })
		);
		await expect(canvas.queryByText("gcp-prod")).toBeNull();
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
	},
};

/** Every run filter, open, as the Kaizen runs list draws it. */
export const KaizenRuns: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 520 } } },
	args: { fields: RUN_FIELDS, defaultOpen: true },
	render: function Render(args) {
		const scope = useRef<HTMLDivElement>(null);
		return (
			<div
				ref={scope}
				data-crop="filter"
				className="relative flex min-h-[470px] w-[360px] flex-col items-start"
			>
				<PortalProvider container={scope}>
					<FilterPopover {...args} />
				</PortalProvider>
			</div>
		);
	},
	play: async ({ canvas }) => {
		await expect(await canvas.findAllByRole("combobox")).toHaveLength(9);
	},
};
