import type { Meta, StoryObj } from "@storybook/react-vite";
import { BoxIcon, FolderIcon, PlayIcon, WorkflowIcon } from "lucide-react";
import { useState } from "react";
import { fn } from "storybook/test";

import { Orb } from "@zenml/hashi/components/Orb";
import { Button } from "@zenml/hashi/primitives/button";

import {
	FindOrAsk,
	useFindOrAskState,
	type FindOrAskGroup,
	type FindOrAskProps,
} from "./FindOrAsk";

const tabs = [
	{ id: "all", label: "All" },
	{ id: "pipelines", label: "Pipelines" },
	{ id: "runs", label: "Runs" },
	{ id: "models", label: "Models" },
	{ id: "artifacts", label: "Artifacts" },
	{ id: "deployments", label: "Deployments" },
];

const groups: FindOrAskGroup[] = [
	{
		heading: "Pipelines",
		items: [
			{
				id: "pipeline:churn_training",
				label: "churn_training",
				icon: <WorkflowIcon className="size-4" />,
				onSelect: fn(),
			},
			{
				id: "pipeline:churn_batch_inference",
				label: "churn_batch_inference",
				icon: <WorkflowIcon className="size-4" />,
				onSelect: fn(),
			},
		],
	},
	{
		heading: "Runs",
		items: [
			{
				id: "run:482",
				prefix: "#0482-",
				label: "churn_training-2026_12_03",
				meta: "Failed",
				metaTone: "error",
				icon: <PlayIcon className="size-4" />,
				onSelect: fn(),
			},
			{
				id: "run:481",
				prefix: "#0481-",
				label: "churn_training-2026_12_03",
				meta: "Completed",
				metaTone: "success",
				icon: <PlayIcon className="size-4" />,
				onSelect: fn(),
			},
		],
	},
	{
		heading: "Models",
		items: [
			{
				id: "model:churn-classifier",
				label: "churn-classifier",
				meta: "v14 production",
				icon: <BoxIcon className="size-4" />,
				onSelect: fn(),
			},
		],
	},
];

const scope = {
	label: "ml-platform",
	icon: <FolderIcon className="size-3.5 text-muted-foreground" />,
};

const ask = {
	label: "churn",
	icon: <Orb hue="sage" size={24} />,
	onSelect: fn(),
};

type StoryArgs = Pick<
	FindOrAskProps,
	"groups" | "tabs" | "scope" | "ask" | "status" | "emptyMessage"
>;

/** A button opens it; ⌘K / Ctrl+K toggles it too. */
function Demo(args: StoryArgs) {
	const state = useFindOrAskState();
	return (
		<>
			<Button variant="outline" onClick={() => state.setOpen(true)}>
				Find or ask
			</Button>
			<FindOrAsk
				{...args}
				open={state.open}
				onOpenChange={state.setOpen}
				query={state.query}
				onQueryChange={state.setQuery}
				tab={state.tab}
				onTabChange={state.setTab}
				scope={state.scopeLeft ? undefined : args.scope}
				onLeaveScope={state.leaveScope}
			/>
		</>
	);
}

const meta: Meta<StoryArgs> = {
	title: "Components/FindOrAsk",
	component: Demo,
	parameters: { layout: "centered" },
	args: { groups, tabs, scope, ask },
	argTypes: {
		status: {
			control: "inline-radio",
			options: [undefined, "pending", "loading", "error"],
		},
	},
	render: (args) => <Demo {...args} />,
};

export default meta;
type Story = StoryObj<StoryArgs>;

export const Default: Story = {};

/** Nothing has arrived yet: skeleton rows stand in. */
export const Pending: Story = { args: { groups: [], status: "pending" } };

/** Results kept from the search before stay under a thin bar while the next ones load. */
export const Refreshing: Story = { args: { status: "loading" } };

export const LoadError: Story = { args: { groups: [], status: "error" } };

export const Empty: Story = { args: { groups: [], ask: undefined } };

function OpenDemo(args: StoryArgs) {
	const [query, setQuery] = useState("churn");
	const [tab, setTab] = useState("all");
	return (
		<FindOrAsk
			{...args}
			open
			onOpenChange={fn()}
			query={query}
			onQueryChange={setQuery}
			tab={tab}
			onTabChange={setTab}
			onLeaveScope={fn()}
		/>
	);
}

/** Scoped, with tabs, results and the Ask row. */
export const Open: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 640 } } },
	render: (args) => <OpenDemo {...args} />,
};
