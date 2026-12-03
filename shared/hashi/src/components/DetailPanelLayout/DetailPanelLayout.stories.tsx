import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { PanelRight } from "lucide-react";
import { expect, fn, waitFor } from "storybook/test";

import { PanelHeader } from "@zenml/hashi/components/PanelHeader";
import { Property, PropertyList } from "@zenml/hashi/components/PropertyList";
import { Button } from "@zenml/hashi/primitives/button";

import { DetailPanelLayout } from "./DetailPanelLayout";

function RunDetailsPanel({ onClose }: { onClose(): void }) {
	return (
		<aside
			aria-label="Run details"
			className="flex h-full min-h-0 w-full flex-col overflow-y-auto"
		>
			<PanelHeader
				variant="panel"
				title="Run details"
				closeLabel="Close details"
				onClose={onClose}
			/>
			<PropertyList variant="panel" className="px-5 pb-5">
				<Property label="Run" value="training_pipeline-2026_11_09-14_02_51" />
				<Property label="Status" value="Completed" />
				<Property label="Stack" value="gcp-vertex-production" />
				<Property label="Orchestrator" value="vertex" />
				<Property label="Duration" value="12m 41s" />
			</PropertyList>
		</aside>
	);
}

function Screen({ onOpen }: { onOpen?: () => void }) {
	return (
		<div className="flex min-h-0 flex-1 flex-col">
			<header className="flex h-11 shrink-0 items-center justify-between border-b border-border px-5">
				<span className="text-body font-medium">Run DAG</span>
				{onOpen && (
					<Button size="sm" variant="outline" onClick={onOpen}>
						<PanelRight aria-hidden />
						All details
					</Button>
				)}
			</header>
			<div className="flex flex-1 items-center justify-center text-body text-muted-foreground-text">
				load_data → preprocess → train_model → evaluate
			</div>
		</div>
	);
}

const meta = {
	title: "Components/Detail/DetailPanelLayout",
	component: DetailPanelLayout,
	parameters: { layout: "fullscreen" },
	args: {
		open: true,
		resizeLabel: "Resize run details",
		defaultWidth: 440,
		onClose: fn(),
		children: <Screen />,
	},
	render: (args) => (
		<div className="flex h-[480px] w-full bg-background">
			<DetailPanelLayout
				{...args}
				panel={<RunDetailsPanel onClose={args.onClose} />}
			/>
		</div>
	),
} satisfies Meta<typeof DetailPanelLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await expect(
			canvas.getByRole("complementary", { name: "Run details" })
		).toBeVisible();
		await userEvent.click(
			canvas.getByRole("button", { name: "Close details" })
		);
		await expect(args.onClose).toHaveBeenCalled();
	},
};

export const Closed: Story = {
	args: { open: false },
};

/** The panel pushes the screen aside as it opens; Escape or its close button shuts it */
export const Toggle: Story = {
	render: function Render(args) {
		const [open, setOpen] = useState(false);
		return (
			<div className="flex h-[480px] w-full bg-background">
				<DetailPanelLayout
					{...args}
					open={open}
					onClose={() => setOpen(false)}
					panel={<RunDetailsPanel onClose={() => setOpen(false)} />}
				>
					<Screen onOpen={() => setOpen(true)} />
				</DetailPanelLayout>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "All details" }));
		await expect(
			await canvas.findByRole("complementary", { name: "Run details" })
		).toBeVisible();
		await userEvent.keyboard("{Escape}");
		await waitFor(() =>
			expect(
				canvas.queryByRole("complementary", { name: "Run details" })
			).toBeNull()
		);
	},
};
