import type { Meta, StoryObj } from "@storybook/react-vite";

const roles = [
	{
		name: "text-micro",
		spec: "10 / 12",
		use: "Keycaps, badges, durations",
		className: "text-micro",
		sample: "Run 4f2a · 12s",
	},
	{
		name: "text-label",
		spec: "12 / 16",
		use: "Property labels, column headers, captions",
		className: "text-label",
		sample: "Last updated",
	},
	{
		name: "text-value",
		spec: "12 / 16",
		use: "Property values, table cells",
		className: "text-value",
		sample: "train_model · 4 min ago",
	},
	{
		name: "text-eyebrow",
		spec: "12 / 16 · 600 · 0.04em",
		use: "Uppercase section labels",
		className: "text-eyebrow",
		sample: "Found overnight",
	},
	{
		name: "text-cell-lead",
		spec: "14 / 20",
		use: "A table's first column",
		className: "text-cell-lead",
		sample: "nightly-retrain",
	},
	{
		name: "text-body",
		spec: "14 / 20",
		use: "Prose, buttons, tabs, menu items, fields",
		className: "text-body",
		sample: "The pipeline finished and the model passed every check.",
	},
	{
		name: "text-title",
		spec: "16 / 24 · 600",
		use: "Card and section headings",
		className: "text-title",
		sample: "Training runs",
	},
	{
		name: "text-h20",
		spec: "20 / 28 · 600 · -0.01em",
		use: "Page titles",
		className: "text-h20",
		sample: "Pipelines",
	},
	{
		name: "text-h24",
		spec: "24 / 32 · 600 · -0.015em",
		use: "Display",
		className: "text-h24",
		sample: "Good morning",
	},
];

function TypeRoles() {
	return (
		<div className="w-[56rem] max-w-full text-foreground">
			<div className="divide-y divide-border">
				{roles.map((role) => (
					<div
						key={role.name}
						className="grid grid-cols-[12rem_1fr] items-baseline gap-x-6 gap-y-1 py-3"
					>
						<div className="font-mono text-value">{role.name}</div>
						<div className={role.className}>{role.sample}</div>
						<div className="col-span-2 col-start-1 text-label">
							{role.spec} · {role.use}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}

const meta: Meta<typeof TypeRoles> = {
	title: "Foundations/Type",
	component: TypeRoles,
	parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof TypeRoles>;

export const Roles: Story = {};

export const OverrideWeight: Story = {
	render: () => (
		<div className="space-y-2 text-foreground">
			<div className="text-title">Title, default weight</div>
			<div className="text-title font-normal">Title with font-normal</div>
			<div className="text-h20 tracking-normal">
				Page title with tracking-normal
			</div>
		</div>
	),
};
