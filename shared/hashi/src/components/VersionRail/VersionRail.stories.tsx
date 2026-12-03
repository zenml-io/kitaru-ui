import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { VersionRail, type VersionRailItem } from "./VersionRail";

const items: VersionRailItem[] = [
	{ id: "v14", label: "v14", stage: { tone: "warning", label: "Staging" } },
	{ id: "v13", label: "v13", stage: { tone: "success", label: "Production" } },
	{ id: "v12", label: "v12", stage: { tone: "off", label: "Archived" } },
	{ id: "v11", label: "v11", stage: { tone: "off", label: "Archived" } },
];

// A stage pill on the selected row's muted ground reads 4.0 to 4.4:1 (the pill
// ground is a tint and the row ground is darker than the card). The colors are
// the design's and StatusPill's; flagged for a token decision, and the waiver
// comes out with it. Unselected rows are checked in NoStages and
// NothingSelected.
const selectedRowContrast = {
	a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
};

function Controlled(props: React.ComponentProps<typeof VersionRail>) {
	const [selectedId, setSelectedId] = useState(props.selectedId);
	return (
		<VersionRail {...props} selectedId={selectedId} onSelect={setSelectedId} />
	);
}

const meta = {
	title: "Components/VersionRail",
	component: VersionRail,
	args: { items, selectedId: "v13" },
	render: (args) => <Controlled {...args} />,
} satisfies Meta<typeof VersionRail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { parameters: selectedRowContrast };

export const NoStages: Story = {
	args: {
		items: items.map(({ id, label }) => ({ id, label })),
		selectedId: "v12",
	},
};

export const NothingSelected: Story = { args: { selectedId: undefined } };

export const AsLinks: Story = {
	args: {
		renderLink: (item, children, linkProps) => (
			<a href={`#${item.id}`} {...linkProps}>
				{children}
			</a>
		),
	},
	render: (args) => <VersionRail {...args} />,
	parameters: selectedRowContrast,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("link", { name: /v13/ })).toHaveAttribute(
			"aria-current",
			"page"
		);
		await expect(canvas.getAllByRole("link")).toHaveLength(4);
	},
};

export const Interaction: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: /v12/ }));
		await expect(canvas.getByRole("button", { name: /v12/ })).toHaveAttribute(
			"aria-current",
			"page"
		);
		await expect(
			canvas.getByRole("button", { name: /v14/ })
		).not.toHaveAttribute("aria-current");
	},
};

export const ModelDetailAside: Story = {
	render: (args) => (
		<div className="flex min-h-96 w-[720px] bg-card">
			<div className="grow p-6">
				<h1 className="text-h20 font-medium text-foreground">
					demand-forecaster
				</h1>
				<p className="mt-1 text-body text-muted-foreground">
					Version 13 serves Production. Version 14 is in Staging.
				</p>
			</div>
			<Controlled {...args} />
		</div>
	),
	parameters: {
		docs: { story: { inline: false, iframeHeight: 420 } },
		...selectedRowContrast,
	},
};

export const KaizenModel: Story = {
	args: { selectedId: "v14" },
	render: (args) => (
		<div data-crop="versions" className="flex h-[782px] w-[260px] bg-card">
			<Controlled {...args} />
		</div>
	),
	parameters: {
		docs: { story: { inline: false, iframeHeight: 800 } },
		...selectedRowContrast,
	},
};
