import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";

import { Orb } from "@zenml/hashi/components/Orb";
import { StatusMark } from "@zenml/hashi/components/StatusMark";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import {
	Tabs as HashiTabs,
	TabsList,
	TabsTrigger,
	TabsIndicator,
} from "@zenml/hashi/primitives/tabs";

import { Button } from "@zenml/hashi/primitives/button";

import { BOT_FORM } from "../../storybook/fixtures";
import { PanelHeader } from "./PanelHeader";

const meta = {
	title: "Components/PanelHeader",
	component: PanelHeader,
	args: {
		variant: "form",
		title: BOT_FORM.title,
		subtitle: BOT_FORM.subtitle,
		closeLabel: BOT_FORM.close,
		onClose: fn(),
	},
} satisfies Meta<typeof PanelHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Form: Story = {};

export const FormNoSubtitle: Story = {
	args: { title: BOT_FORM.editTitle, subtitle: undefined },
};

export const WithoutClose: Story = {
	args: { onClose: undefined },
};

/** A form heading with a contextual action beside its close control. */
export const WithActions: Story = {
	args: {
		actions: (
			<Button type="button" variant="outline" size="sm">
				Preview
			</Button>
		),
	},
};

export const KaizenForm: Story = {
	render: (args) => (
		<div data-crop="panel-header" className="w-[439px] bg-card">
			<PanelHeader {...args} />
		</div>
	),
};

export const Panel: Story = {
	args: {
		variant: "panel",
		title: "Ask",
		subtitle: undefined,
		closeLabel: "Close Ask",
		leading: <Orb hue="sage" size={24} />,
	},
};

const outputTabs = (
	<TabsList variant="line" tone="foreground" aria-label="Panel">
		<TabsTrigger value="outputs">Outputs</TabsTrigger>
		<TabsTrigger value="screen">Screen</TabsTrigger>
		<TabsTrigger value="terminal">Terminal</TabsTrigger>
	</TabsList>
);

export const Tabs: Story = {
	args: {
		variant: "tabs",
		title: undefined,
		subtitle: undefined,
		closeLabel: "Close panel",
		tabs: outputTabs,
	},
	render: (args) => (
		<HashiTabs defaultValue="outputs" className="w-[439px] gap-0">
			<PanelHeader {...args} />
		</HashiTabs>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("tab", { name: "Screen" }));
		await expect(canvas.getByRole("tab", { name: "Screen" })).toHaveAttribute(
			"aria-selected",
			"true"
		);
		await userEvent.keyboard("{ArrowRight}{Enter}");
		await expect(canvas.getByRole("tab", { name: "Terminal" })).toHaveAttribute(
			"aria-selected",
			"true"
		);
	},
};

export const Slot: Story = {
	args: {
		variant: "slot",
		title: undefined,
		subtitle: undefined,
		onClose: undefined,
		closeLabel: "Close Ask",
		tabs: (
			<TabsList variant="line" tone="foreground" aria-label="Panel slot">
				<TabsTrigger value="drawer">Step 3</TabsTrigger>
				<TabsTrigger value="ask">
					<Orb hue="sage" size={20} />
					Ask
				</TabsTrigger>
			</TabsList>
		),
	},
	render: (args) => (
		<HashiTabs defaultValue="drawer" className="w-[439px] gap-0">
			<PanelHeader {...args} />
		</HashiTabs>
	),
};

export const SlotAsk: Story = {
	...Slot,
	args: { ...Slot.args, onClose: fn() },
	render: (args) => (
		<HashiTabs defaultValue="ask" className="w-[439px] gap-0">
			<PanelHeader {...args} />
		</HashiTabs>
	),
};

// A trusted browser press is needed: testing-library's synthetic pointer does
// not activate the CSS :active pseudo-class. The normal Storybook canvas keeps
// its standard click interaction; Vitest additionally checks the held press.
const checkZenClose: Story["play"] = async ({ canvasElement, args }) => {
	const close = within(canvasElement).getByRole("button", {
		name: args.closeLabel!,
	});
	if (import.meta.env.MODE === "test") {
		const { userEvent: browserUserEvent } = await import("vitest/browser");
		let pressed:
			| { active: boolean; transform: string; scale: string }
			| undefined;
		close.addEventListener(
			"mousedown",
			() => {
				const style = getComputedStyle(close);
				pressed = {
					active: close.matches(":active"),
					transform: style.transform,
					scale: style.scale,
				};
			},
			{ once: true }
		);
		await browserUserEvent.click(close);
		await browserUserEvent.keyboard("{Tab}");
		close.focus();
		await expect(close.matches(":focus-visible")).toBe(true);
		await expect(getComputedStyle(close).outlineOffset).toBe("0px");
		close.blur();
		await expect(pressed).toEqual({
			active: true,
			transform: "none",
			scale: "1",
		});
	} else {
		await userEvent.click(close);
	}
	await expect(args.onClose).toHaveBeenCalled();
};

export const Details: Story = {
	args: {
		variant: "details",
		title: "Details",
		subtitle: undefined,
		closeLabel: "Close details",
	},
	play: checkZenClose,
};

const onBack = fn();

/** An output's viewer in the outputs panel: back to the list, then the output's name (Paper 07 C1) */
export const DetailsWithBack: Story = {
	args: {
		variant: "details",
		title: <span className="font-mono">returns_agent/agent.py</span>,
		subtitle: undefined,
		closeLabel: "Close outputs",
		onBack,
		backLabel: "Back to outputs",
	},
	decorators: [
		(Story) => (
			<div className="w-[438px] bg-card">
				<Story />
			</div>
		),
	],
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Back to outputs" })
		);
		await expect(onBack).toHaveBeenCalled();
	},
};

const stepTabs = (
	<TabsList variant="line" aria-label="Step" className="gap-4.5">
		<TabsTrigger value="overview">Overview</TabsTrigger>
		<TabsTrigger value="code">Code</TabsTrigger>
		<TabsTrigger value="logs">Logs</TabsTrigger>
		<TabsTrigger value="io">Inputs/Outputs</TabsTrigger>
		<TabsTrigger value="configuration">Configuration</TabsTrigger>
	</TabsList>
);

export const Step: Story = {
	args: {
		variant: "step",
		title: "score_customers",
		subtitle: undefined,
		closeLabel: "Close step",
		leading: <StatusMark status="failed" label="Failed" />,
		actions: (
			<Button size="sm" className="transition-none active:scale-100">
				Retry from here
			</Button>
		),
		tabs: stepTabs,
	},
	render: (args) => (
		<HashiTabs defaultValue="overview" className="w-[439px] gap-0 bg-card">
			<PanelHeader {...args} />
		</HashiTabs>
	),
	play: checkZenClose,
};

/** A one-row head with a subtitle stacks it under the title and truncates it */
export const StepWithSubtitle: Story = {
	args: {
		variant: "step",
		title: "Jonas Weber",
		subtitle: "jonas@acme.dev",
		closeLabel: "Close",
		leading: (
			<span className="grid size-8 place-items-center rounded-full bg-muted text-label">
				J
			</span>
		),
		tabs: stepTabs,
	},
	render: (args) => (
		<HashiTabs defaultValue="overview" className="w-[439px] gap-0 bg-card">
			<PanelHeader {...args} />
		</HashiTabs>
	),
};

export const Run: Story = {
	args: {
		variant: "run",
		title: undefined,
		subtitle: undefined,
		closeLabel: "Close run",
		leading: (
			<span className="text-label text-tertiary-foreground">Pipeline run</span>
		),
		actions: (
			<Button
				variant="link"
				size="sm"
				className="h-auto gap-1 rounded-sm p-0 text-label text-primary transition-colors duration-(--motion-feedback) hover:text-success-text hover:no-underline active:scale-100 has-[>svg]:px-0"
			>
				Open in ZenML
				<svg
					width={12}
					height={12}
					viewBox="0 0 24 24"
					aria-hidden
					className="size-3"
				>
					<path
						d="M7 17L17 7M9 7h8v8"
						fill="none"
						stroke="currentColor"
						strokeWidth={2}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</Button>
		),
	},
};

const drawerActions = (
	<div className="flex items-center gap-1">
		<IconButton
			size="icon-xs"
			label="Previous step"
			keys="↑"
			icon={<ChevronUpIcon className="size-4" />}
			className="text-tertiary-foreground"
		/>
		<IconButton
			size="icon-xs"
			label="Next step"
			keys="↓"
			icon={<ChevronDownIcon className="size-4" />}
			className="text-tertiary-foreground"
		/>
	</div>
);

export const Drawer: Story = {
	args: {
		variant: "drawer",
		title: "Changed the fallback in agent.py",
		subtitle: undefined,
		closeLabel: "Close step",
		leading: (
			<span className="text-label text-tertiary-foreground tabular-nums">
				Step 3 of 6
			</span>
		),
		actions: drawerActions,
	},
	play: async ({ canvasElement, args }) => {
		await userEvent.click(
			within(canvasElement).getByRole("button", { name: "Close step" })
		);
		await expect(args.onClose).toHaveBeenCalled();
	},
};

export const SessionDrawer: Story = {
	args: {
		...Drawer.args,
		title: "Kettle return, 12 days after purchase",
		meta: "Session 8 · yesterday 16:40",
		leading: <span className="sr-only">Session 8 of 8</span>,
		closeLabel: "Close session",
		actions: (
			<div className="flex items-center gap-1">
				<IconButton
					size="icon-xs"
					label="Previous session"
					keys="↑"
					icon={<ChevronUpIcon className="size-4" />}
					className="text-tertiary-foreground"
				/>
				<IconButton
					size="icon-xs"
					label="Next session"
					keys="↓"
					disabled
					icon={<ChevronDownIcon className="size-4" />}
					className="text-tertiary-foreground"
				/>
			</div>
		),
	},
};

/** A chat drawer head composed with the separate, gliding drawer tab list. */
export const DrawerWithTabs: Story = {
	args: Drawer.args,
	render: (args) => (
		<HashiTabs defaultValue="diff" className="w-[439px] gap-0">
			<PanelHeader {...args} />
			<TabsList
				variant="line"
				tone="foreground"
				aria-label="Step"
				className="w-full [scrollbar-width:none] justify-start overflow-x-auto border-b border-border px-5"
			>
				<TabsTrigger value="diff">Diff</TabsTrigger>
				<TabsTrigger value="tool-calls">Tool calls 2</TabsTrigger>
				<TabsTrigger value="commands">Commands 1</TabsTrigger>
				<TabsTrigger value="logs">Logs</TabsTrigger>
				<TabsTrigger value="recording">Recording</TabsTrigger>
				<TabsTrigger value="timeline">Timeline</TabsTrigger>
				<TabsIndicator />
			</TabsList>
		</HashiTabs>
	),
};

export const RunWithTabs: Story = {
	args: Run.args,
	render: (args) => (
		<HashiTabs defaultValue="steps" className="w-[439px] gap-0">
			<PanelHeader {...args} />
			<TabsList
				variant="line"
				tone="foreground"
				size="sm"
				aria-label="Run"
				className="w-full justify-start border-b border-border px-5"
			>
				<TabsTrigger value="steps">Steps</TabsTrigger>
				<TabsTrigger value="artifacts">Artifacts</TabsTrigger>
				<TabsTrigger value="logs">Logs</TabsTrigger>
				<TabsTrigger value="configuration">Configuration</TabsTrigger>
			</TabsList>
		</HashiTabs>
	),
};

export const KaizenTabs: Story = {
	args: Tabs.args,
	render: (args) => (
		<div data-crop="tabs" className="w-[439px] bg-card">
			<HashiTabs defaultValue="outputs" className="gap-0">
				<PanelHeader {...args} />
			</HashiTabs>
		</div>
	),
};

export const KaizenDrawer: Story = {
	args: Drawer.args,
	render: (args) => (
		<div data-crop="drawer" className="w-[439px] bg-card">
			<PanelHeader {...args} />
		</div>
	),
};

export const KaizenRun: Story = {
	args: Run.args,
	render: (args) => (
		<div data-crop="run" className="w-[439px] bg-card">
			<PanelHeader {...args} />
		</div>
	),
};

export const KaizenDetails: Story = {
	args: Details.args,
	render: (args) => (
		<div data-crop="details" className="w-[439px] bg-card">
			<PanelHeader {...args} />
		</div>
	),
};

export const KaizenStep: Story = {
	args: Step.args,
	render: (args) => (
		<div data-crop="step" className="w-[439px] bg-card">
			<HashiTabs defaultValue="overview" className="gap-0">
				<PanelHeader {...args} />
			</HashiTabs>
		</div>
	),
};

/** Exercise the close overrides under Kaizen's press and focus rules. */
export const KaizenDetailsClose: Story = {
	...Details,
	globals: { brand: "kaizen" },
};

export const KaizenStepClose: Story = {
	...Step,
	globals: { brand: "kaizen" },
};
