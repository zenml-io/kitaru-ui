import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { expect } from "storybook/test";

import { DetailFallback } from "@zenml/hashi/components/DetailFallback";
import { DetailLoading } from "@zenml/hashi/components/DetailLoading";
import { DetailMoreMenu } from "@zenml/hashi/components/DetailMoreMenu";
import { Property, PropertyList } from "@zenml/hashi/components/PropertyList";
import { Button } from "@zenml/hashi/primitives/button";
import { DropdownMenuItem } from "@zenml/hashi/primitives/dropdown-menu";

import { DetailFrame, type DetailTabLinkProps } from "./DetailFrame";

type RunTab = "overview" | "steps" | "logs" | "configuration";

const runTabs = [
	{ value: "overview", label: "Overview" },
	{ value: "steps", label: "Steps" },
	{ value: "logs", label: "Logs" },
	{ value: "configuration", label: "Configuration" },
] as const satisfies readonly { value: RunTab; label: string }[];

/** The host's router link; here a plain hash link */
function LinkToRunTab({ tab, ...props }: DetailTabLinkProps<RunTab>) {
	return <a href={`#${tab}`} {...props} />;
}

const overview = (
	<PropertyList variant="panel" className="p-5">
		<Property label="Pipeline" value="training_pipeline" />
		<Property label="Stack" value="gcp-vertex-production" />
		<Property label="Started" value="Nov 9, 2026, 14:02" />
		<Property label="Duration" value="12m 41s" />
	</PropertyList>
);

const actions = (
	<>
		<Button size="sm" variant="outline">
			<RotateCcw aria-hidden />
			Rerun
		</Button>
		<DetailMoreMenu label="More run actions">
			<DropdownMenuItem>Copy run ID</DropdownMenuItem>
			<DropdownMenuItem variant="destructive">Delete run</DropdownMenuItem>
		</DetailMoreMenu>
	</>
);

const meta = {
	title: "Components/Detail/DetailFrame",
	component: DetailFrame<RunTab>,
	parameters: { layout: "fullscreen" },
	args: {
		label: "Run sections",
		activeTab: "overview",
		tabs: runTabs,
		LinkToTab: LinkToRunTab,
		children: overview,
	},
	render: (args) => (
		<div className="flex h-[420px] w-full bg-card">
			<DetailFrame {...args} />
		</div>
	),
} satisfies Meta<typeof DetailFrame<RunTab>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("tablist", { name: "Run sections" })
		).toBeVisible();
		await expect(canvas.getByRole("tab", { name: "Logs" })).toHaveAttribute(
			"href",
			"#logs"
		);
	},
};

/** The screen's buttons and ⋯ menu sit at the tab row's end */
export const WithActions: Story = {
	args: { actions },
};

/** `notice` sits above the body, such as a failed background refresh */
export const WithNotice: Story = {
	args: {
		actions,
		notice: (
			<p role="alert" className="px-5 py-2 text-body text-destructive">
				Couldn&apos;t refresh this run.{" "}
				<button type="button" className="underline">
					Retry
				</button>
			</p>
		),
	},
};

export const Loading: Story = {
	args: {
		activeTab: "steps",
		actions,
		children: <DetailLoading label="Loading steps" variant="list" />,
	},
};

export const Empty: Story = {
	args: {
		activeTab: "logs",
		actions,
		children: (
			<DetailFallback
				title="No logs"
				description="This run didn’t write any logs, or they weren’t stored."
			/>
		),
	},
};

/** The body scrolls on its own below the fixed tab row */
export const ScrollingBody: Story = {
	args: {
		activeTab: "configuration",
		children: (
			<PropertyList variant="panel" className="p-5">
				{Array.from({ length: 30 }, (_, i) => (
					<Property
						key={i}
						label={`parameters.learning_rate_${i + 1}`}
						value={(0.001 * (i + 1)).toFixed(3)}
					/>
				))}
			</PropertyList>
		),
	},
};

/** A realistic screen: switching tabs swaps the body like the host's router */
export const Composed: Story = {
	args: { actions },
	render: function Render(args) {
		const [tab, setTab] = useState<RunTab>("overview");
		return (
			<div className="flex h-[420px] w-full bg-card">
				<DetailFrame
					{...args}
					activeTab={tab}
					LinkToTab={({ tab: target, ...props }) => (
						<a
							href={`#${target}`}
							{...props}
							onClick={(event) => {
								event.preventDefault();
								setTab(target);
							}}
						/>
					)}
				>
					{tab === "overview" ? (
						overview
					) : (
						<DetailFallback
							title={`No ${tab}`}
							description="This run hasn’t recorded anything here yet."
						/>
					)}
				</DetailFrame>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("tab", { name: "Logs" }));
		await expect(canvas.getByText("No logs")).toBeVisible();
	},
};
