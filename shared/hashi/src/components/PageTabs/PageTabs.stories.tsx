import type { Meta, StoryObj } from "@storybook/react-vite";
import { Play, RefreshCw } from "lucide-react";
import { expect } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { PageTabs, type PageTab } from "./PageTabs";

const sectionTabs: PageTab[] = [
	{ value: "runs", label: "Runs", render: <a href="#runs" /> },
	{ value: "pipelines", label: "Pipelines", render: <a href="#pipelines" /> },
	{ value: "models", label: "Models", render: <a href="#models" /> },
	{ value: "artifacts", label: "Artifacts", render: <a href="#artifacts" /> },
];

const meta = {
	title: "Components/PageTabs",
	component: PageTabs,
	parameters: { layout: "fullscreen" },
	args: { label: "Project sections", value: "runs", tabs: sectionTabs },
} satisfies Meta<typeof PageTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("tablist", { name: "Project sections" })
		).toBeVisible();
		await expect(canvas.getByRole("tab", { name: "Runs" })).toHaveAttribute(
			"href",
			"#runs"
		);
	},
};

export const OtherTabActive: Story = {
	args: { value: "models" },
};

/** `trail` holds the screen's actions at the row's end */
export const WithTrail: Story = {
	args: {
		trail: (
			<>
				<Button size="sm" variant="outline">
					<RefreshCw aria-hidden />
					Refresh
				</Button>
				<Button size="sm">
					<Play aria-hidden />
					New run
				</Button>
			</>
		),
	},
};

/** Tabs that don't fit scroll sideways while the trail stays put */
export const Overflow: Story = {
	args: {
		label: "Run sections",
		value: "overview",
		tabs: [
			"Overview",
			"Steps",
			"Logs",
			"Configuration",
			"Metadata",
			"Artifacts",
			"Visualizations",
			"Code",
		].map((label) => {
			const value = label.toLowerCase();
			return { value, label, render: <a href={`#${value}`} /> };
		}),
		trail: (
			<Button size="sm" variant="outline">
				Rerun
			</Button>
		),
	},
	render: (args) => (
		<div className="w-[420px]">
			<PageTabs {...args} />
		</div>
	),
};
