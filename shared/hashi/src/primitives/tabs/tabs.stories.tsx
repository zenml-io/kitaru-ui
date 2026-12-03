import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import {
	CodeXml,
	FileText,
	Info,
	LayoutDashboard,
	Settings,
	Terminal,
} from "lucide-react";

import {
	Tabs,
	TabsContent,
	TabsIndicator,
	TabsList,
	TabsTrigger,
} from "./tabs";

const meta: Meta<typeof Tabs> = {
	title: "Primitives/Tabs",
	component: Tabs,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=81-22",
		},
	},
	args: {
		defaultValue: "overview",
		orientation: "horizontal",
	},
	argTypes: {
		orientation: {
			control: "select",
			options: ["horizontal", "vertical"],
		},
	},
};

export default meta;
type Story = StoryObj<typeof Tabs>;

// ---------------------------------------------------------------------------
// Default — driven by args so the controls panel works
// ---------------------------------------------------------------------------

export const Default: Story = {
	render: (args) => (
		<Tabs {...args}>
			<TabsList>
				<TabsTrigger value="overview">Overview</TabsTrigger>
				<TabsTrigger value="diff">Diff</TabsTrigger>
				<TabsTrigger value="logs">Logs</TabsTrigger>
				<TabsTrigger value="cost">Cost</TabsTrigger>
			</TabsList>
			<TabsContent value="overview" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Overview content — DAG visualization would go here.
				</p>
			</TabsContent>
			<TabsContent value="diff" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Diff content — run comparison would go here.
				</p>
			</TabsContent>
			<TabsContent value="logs" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Logs content — structured log entries would go here.
				</p>
			</TabsContent>
			<TabsContent value="cost" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Cost content — token and compute breakdown would go here.
				</p>
			</TabsContent>
		</Tabs>
	),
};

// ---------------------------------------------------------------------------
// ListVariants — default (pill) vs line (underline)
// ---------------------------------------------------------------------------

export const ListVariants: Story = {
	render: () => (
		<div className="space-y-8">
			<div>
				<p className="mb-3 text-xs tracking-wider text-muted-foreground uppercase">
					default (pill)
				</p>
				<Tabs defaultValue="overview">
					<TabsList>
						<TabsTrigger value="overview">Overview</TabsTrigger>
						<TabsTrigger value="runs">Runs</TabsTrigger>
						<TabsTrigger value="artifacts">Artifacts</TabsTrigger>
						<TabsTrigger value="settings">Settings</TabsTrigger>
					</TabsList>
					<TabsContent value="overview" className="mt-4">
						<p className="text-sm text-muted-foreground">Overview content.</p>
					</TabsContent>
					<TabsContent value="runs" className="mt-4">
						<p className="text-sm text-muted-foreground">Runs content.</p>
					</TabsContent>
					<TabsContent value="artifacts" className="mt-4">
						<p className="text-sm text-muted-foreground">Artifacts content.</p>
					</TabsContent>
					<TabsContent value="settings" className="mt-4">
						<p className="text-sm text-muted-foreground">Settings content.</p>
					</TabsContent>
				</Tabs>
			</div>

			<div>
				<p className="mb-3 text-xs tracking-wider text-muted-foreground uppercase">
					line (underline indicator)
				</p>
				<Tabs defaultValue="overview">
					<TabsList variant="line" className="border-b border-border">
						<TabsTrigger value="overview">Overview</TabsTrigger>
						<TabsTrigger value="runs">Runs</TabsTrigger>
						<TabsTrigger value="artifacts">Artifacts</TabsTrigger>
						<TabsTrigger value="settings">Settings</TabsTrigger>
					</TabsList>
					<TabsContent value="overview" className="mt-4">
						<p className="text-sm text-muted-foreground">Overview content.</p>
					</TabsContent>
					<TabsContent value="runs" className="mt-4">
						<p className="text-sm text-muted-foreground">Runs content.</p>
					</TabsContent>
					<TabsContent value="artifacts" className="mt-4">
						<p className="text-sm text-muted-foreground">Artifacts content.</p>
					</TabsContent>
					<TabsContent value="settings" className="mt-4">
						<p className="text-sm text-muted-foreground">Settings content.</p>
					</TabsContent>
				</Tabs>
			</div>
		</div>
	),
};

// ---------------------------------------------------------------------------
// WithIcons — line variant with leading lucide icons (execution detail pattern)
// ---------------------------------------------------------------------------

export const WithIcons: Story = {
	render: () => (
		<Tabs defaultValue="overview">
			<TabsList variant="line" className="border-b border-border">
				<TabsTrigger value="overview">
					<Info />
					Overview
				</TabsTrigger>
				<TabsTrigger value="code">
					<CodeXml />
					Code &amp; Config
				</TabsTrigger>
				<TabsTrigger value="logs">
					<FileText />
					Logs
				</TabsTrigger>
				<TabsTrigger value="terminal">
					<Terminal />
					Terminal
				</TabsTrigger>
			</TabsList>
			<TabsContent value="overview" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Step overview — input/output artifacts and metadata would appear here.
				</p>
			</TabsContent>
			<TabsContent value="code" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Source code and runtime configuration.
				</p>
			</TabsContent>
			<TabsContent value="logs" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Structured log output from the step.
				</p>
			</TabsContent>
			<TabsContent value="terminal" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Raw terminal output stream.
				</p>
			</TabsContent>
		</Tabs>
	),
};

// ---------------------------------------------------------------------------
// DisabledTrigger — one tab locked (e.g. feature not yet available)
// ---------------------------------------------------------------------------

export const DisabledTrigger: Story = {
	render: () => (
		<Tabs defaultValue="traces">
			<TabsList variant="line" className="border-b border-border">
				<TabsTrigger value="traces">Traces</TabsTrigger>
				<TabsTrigger value="metrics">Metrics</TabsTrigger>
				<TabsTrigger value="alerts">Alerts</TabsTrigger>
				<TabsTrigger value="settings" disabled>
					Settings
				</TabsTrigger>
			</TabsList>
			<TabsContent value="traces" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Production traces for the zenml-eu-central workspace.
				</p>
			</TabsContent>
			<TabsContent value="metrics" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Aggregated pipeline metrics.
				</p>
			</TabsContent>
			<TabsContent value="alerts" className="mt-4">
				<p className="text-sm text-muted-foreground">
					Configured alert rules and history.
				</p>
			</TabsContent>
		</Tabs>
	),
};

// ---------------------------------------------------------------------------
// Vertical — sidebar-style navigation orientation
// ---------------------------------------------------------------------------

export const Vertical: Story = {
	render: () => (
		<Tabs orientation="vertical" defaultValue="general" className="min-h-48">
			<TabsList className="w-40">
				<TabsTrigger value="general">
					<LayoutDashboard />
					General
				</TabsTrigger>
				<TabsTrigger value="integrations">
					<CodeXml />
					Integrations
				</TabsTrigger>
				<TabsTrigger value="logs">
					<FileText />
					Logs
				</TabsTrigger>
				<TabsTrigger value="settings">
					<Settings />
					Settings
				</TabsTrigger>
			</TabsList>
			<TabsContent value="general" className="p-4">
				<p className="text-sm text-muted-foreground">
					General workspace settings for zenml-eu-central.
				</p>
			</TabsContent>
			<TabsContent value="integrations" className="p-4">
				<p className="text-sm text-muted-foreground">
					Connected integrations and credentials.
				</p>
			</TabsContent>
			<TabsContent value="logs" className="p-4">
				<p className="text-sm text-muted-foreground">
					Audit logs for this workspace.
				</p>
			</TabsContent>
			<TabsContent value="settings" className="p-4">
				<p className="text-sm text-muted-foreground">
					Advanced configuration options.
				</p>
			</TabsContent>
		</Tabs>
	),
};

// ---------------------------------------------------------------------------
// ManyTabs — overflow / wide list to verify wrapping behaviour
// ---------------------------------------------------------------------------

export const ManyTabs: Story = {
	render: () => (
		<Tabs defaultValue="overview">
			<TabsList>
				<TabsTrigger value="overview">Overview</TabsTrigger>
				<TabsTrigger value="runs">Runs</TabsTrigger>
				<TabsTrigger value="artifacts">Artifacts</TabsTrigger>
				<TabsTrigger value="models">Models</TabsTrigger>
				<TabsTrigger value="deployments">Deployments</TabsTrigger>
				<TabsTrigger value="schedules">Schedules</TabsTrigger>
				<TabsTrigger value="secrets">Secrets</TabsTrigger>
				<TabsTrigger value="settings">Settings</TabsTrigger>
			</TabsList>
			<TabsContent value="overview" className="mt-4">
				<p className="text-sm text-muted-foreground">Pipeline overview.</p>
			</TabsContent>
			<TabsContent value="runs" className="mt-4">
				<p className="text-sm text-muted-foreground">Run history.</p>
			</TabsContent>
			<TabsContent value="artifacts" className="mt-4">
				<p className="text-sm text-muted-foreground">Registered artifacts.</p>
			</TabsContent>
			<TabsContent value="models" className="mt-4">
				<p className="text-sm text-muted-foreground">Registered models.</p>
			</TabsContent>
			<TabsContent value="deployments" className="mt-4">
				<p className="text-sm text-muted-foreground">Active deployments.</p>
			</TabsContent>
			<TabsContent value="schedules" className="mt-4">
				<p className="text-sm text-muted-foreground">Configured schedules.</p>
			</TabsContent>
			<TabsContent value="secrets" className="mt-4">
				<p className="text-sm text-muted-foreground">Secret references.</p>
			</TabsContent>
			<TabsContent value="settings" className="mt-4">
				<p className="text-sm text-muted-foreground">Pipeline settings.</p>
			</TabsContent>
		</Tabs>
	),
};

// ---------------------------------------------------------------------------
// Composed — realistic execution-detail panel (line variant + icons + content)
// ---------------------------------------------------------------------------

export const Composed: Story = {
	render: () => (
		<div className="rounded-lg border border-border">
			<div className="flex items-center justify-between border-b border-border px-4 py-3">
				<span className="text-sm font-medium">train_model · step</span>
				<span className="text-xs text-muted-foreground">2m 14s</span>
			</div>
			<Tabs defaultValue="overview">
				<div className="border-b border-border px-4">
					<TabsList variant="line">
						<TabsTrigger value="overview">
							<Info />
							Overview
						</TabsTrigger>
						<TabsTrigger value="code">
							<CodeXml />
							Code
						</TabsTrigger>
						<TabsTrigger value="logs">
							<FileText />
							Logs
						</TabsTrigger>
					</TabsList>
				</div>
				<TabsContent value="overview" className="p-4">
					<div className="space-y-3">
						<div className="flex justify-between text-sm">
							<span className="text-muted-foreground">Pipeline</span>
							<span className="font-mono">production-traces</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-muted-foreground">Stack</span>
							<span className="font-mono">zenml-eu-central</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-muted-foreground">Orchestrator</span>
							<span className="font-mono">kubernetes</span>
						</div>
					</div>
				</TabsContent>
				<TabsContent value="code" className="p-4">
					<pre className="rounded bg-muted p-3 font-mono text-xs text-muted-foreground">
						{`@step\ndef train_model(dataset: pd.DataFrame) -> Model:\n    ...\n`}
					</pre>
				</TabsContent>
				<TabsContent value="logs" className="p-4">
					<pre className="rounded bg-muted p-3 font-mono text-xs text-muted-foreground">
						{`[INFO] Loading dataset from artifact store\n[INFO] Training started\n[INFO] Epoch 1/10 — loss: 0.421\n`}
					</pre>
				</TabsContent>
			</Tabs>
		</div>
	),
};

// ---------------------------------------------------------------------------
// Kaizen looks. Panel, drawer and compact tabs open in the foreground tone;
// page tabs keep the primary tone above.
// ---------------------------------------------------------------------------

// A 56px panel header: the tabs fill its height and sit above its border.
export const KaizenPanel: Story = {
	render: () => (
		<Tabs defaultValue="outputs" className="gap-0">
			<div className="border-t border-border">
				<div className="h-14 border-b border-border">
					<TabsList variant="line" tone="foreground" aria-label="Panel">
						<TabsTrigger value="outputs">Outputs</TabsTrigger>
						<TabsTrigger value="screen">Screen</TabsTrigger>
						<TabsTrigger value="terminal">Terminal</TabsTrigger>
					</TabsList>
				</div>
			</div>
			<TabsContent value="outputs" className="p-4">
				<p className="text-sm text-muted-foreground">
					Nothing to show yet. Files the bot writes land here.
				</p>
			</TabsContent>
			<TabsContent value="screen" className="p-4">
				<p className="text-sm text-muted-foreground">
					The sandbox browser, live.
				</p>
			</TabsContent>
			<TabsContent value="terminal" className="p-4">
				<p className="text-sm text-muted-foreground">
					Commands the bot runs, with their output.
				</p>
			</TabsContent>
		</Tabs>
	),
};

// The step drawer's row: one indicator follows the open tab. The list scrolls
// sideways and fades its right edge on small screens.
export const KaizenDrawer: Story = {
	render: () => (
		<div className="w-[439px] max-sm:w-[325px]">
			<Tabs defaultValue="diff">
				<TabsList
					variant="line"
					tone="foreground"
					aria-label="Step"
					className="w-full [scrollbar-width:none] justify-start overflow-x-auto border-b border-border px-5 max-sm:mask-r-from-[calc(100%-2rem)]"
				>
					<TabsTrigger value="diff">Diff</TabsTrigger>
					<TabsTrigger value="tool-calls">Tool calls 2</TabsTrigger>
					<TabsTrigger value="commands">Commands 1</TabsTrigger>
					<TabsTrigger value="logs">Logs</TabsTrigger>
					<TabsTrigger value="recording">Recording</TabsTrigger>
					<TabsTrigger value="timeline">Timeline</TabsTrigger>
					<TabsIndicator />
				</TabsList>
				<TabsContent value="diff" className="px-5 py-4">
					<p className="text-sm text-muted-foreground">
						2 files changed in src/kaizen/api.
					</p>
				</TabsContent>
				<TabsContent value="tool-calls" className="px-5 py-4">
					<p className="text-sm text-muted-foreground">
						read_file, apply_patch.
					</p>
				</TabsContent>
				<TabsContent value="commands" className="px-5 py-4">
					<p className="text-sm text-muted-foreground">just test</p>
				</TabsContent>
				<TabsContent value="logs" className="px-5 py-4">
					<p className="text-sm text-muted-foreground">No logs.</p>
				</TabsContent>
				<TabsContent value="recording" className="px-5 py-4">
					<p className="text-sm text-muted-foreground">No recording.</p>
				</TabsContent>
				<TabsContent value="timeline" className="px-5 py-4">
					<p className="text-sm text-muted-foreground">Started 2m ago.</p>
				</TabsContent>
			</Tabs>
		</div>
	),
};

const drawerTabs = [
	["diff", "Diff"],
	["tool-calls", "Tool calls 2"],
	["commands", "Commands 1"],
	["logs", "Logs"],
	["recording", "Recording"],
	["timeline", "Timeline"],
] as const;

function DrawerGlide() {
	return (
		<div className="w-[439px]">
			<Tabs defaultValue="diff">
				<TabsList
					variant="line"
					tone="foreground"
					aria-label="Step"
					className="w-full [scrollbar-width:none] justify-start overflow-x-auto border-b border-border px-5"
				>
					{drawerTabs.map(([value, label]) => (
						<TabsTrigger key={value} value={value}>
							{label}
						</TabsTrigger>
					))}
					<TabsIndicator />
				</TabsList>
			</Tabs>
		</div>
	);
}

// Waits for the underline to settle under the open tab, then checks its box and, under Kaizen, its transition
async function expectIndicatorOn(canvasElement: HTMLElement, label: string) {
	const indicator = canvasElement.querySelector<HTMLElement>(
		'[data-slot="tabs-indicator"]'
	)!;
	const tab = [
		...canvasElement.querySelectorAll<HTMLElement>(
			'[data-slot="tabs-trigger"]'
		),
	].find((el) => el.textContent === label)!;
	await waitFor(
		() => {
			const a = indicator.getBoundingClientRect();
			const b = tab.getBoundingClientRect();
			expect(Math.abs(a.left - b.left)).toBeLessThan(0.5);
			expect(Math.abs(a.width - b.width)).toBeLessThan(0.5);
		},
		{ timeout: 1000 }
	);
	// The glide is Kaizen's; other brands move the underline at once
	if (document.documentElement.dataset.app !== "kaizen") return;
	const style = getComputedStyle(indicator);
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
		expect(style.transitionProperty).toBe("none");
	} else {
		expect(style.transitionProperty).toBe("translate, width");
		expect(style.transitionDuration).toBe("0.2s");
		expect(style.transitionTimingFunction).toBe(
			"cubic-bezier(0.23, 1, 0.32, 1)"
		);
	}
}

/**
 * The drawer underline glides between tabs of different widths: 200 ms on
 * the glide curve, moving and resizing together. Click a tab to replay it.
 */
export const KaizenDrawerGlide: Story = {
	render: () => <DrawerGlide />,
	play: async ({ canvasElement }) => {
		const tab = [
			...canvasElement.querySelectorAll<HTMLElement>(
				'[data-slot="tabs-trigger"]'
			),
		].find((el) => el.textContent === "Commands 1")!;
		await userEvent.click(tab);
		await expectIndicatorOn(canvasElement, "Commands 1");
		await userEvent.click(tab.previousElementSibling as HTMLElement);
		await expectIndicatorOn(canvasElement, "Tool calls 2");
	},
};

/** Arrow keys move the open tab, and the underline follows it. */
export const KaizenDrawerKeyboard: Story = {
	render: () => <DrawerGlide />,
	play: async ({ canvasElement }) => {
		const first = canvasElement.querySelector<HTMLElement>(
			'[data-slot="tabs-trigger"]'
		)!;
		first.focus();
		await userEvent.keyboard("{ArrowRight}");
		await userEvent.keyboard("{Enter}");
		await expectIndicatorOn(canvasElement, "Tool calls 2");
	},
};

// The run drawer's 12px row.
export const KaizenCompact: Story = {
	render: () => (
		<div className="w-[439px] max-sm:w-[325px]">
			<Tabs defaultValue="steps">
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
				<TabsContent value="steps" className="px-5 py-3">
					<p className="text-sm text-muted-foreground">
						load_data, train_model, evaluate.
					</p>
				</TabsContent>
				<TabsContent value="artifacts" className="px-5 py-3">
					<p className="text-sm text-muted-foreground">3 artifacts.</p>
				</TabsContent>
				<TabsContent value="logs" className="px-5 py-3">
					<p className="text-sm text-muted-foreground">No logs.</p>
				</TabsContent>
				<TabsContent value="configuration" className="px-5 py-3">
					<p className="text-sm text-muted-foreground">
						Default stack, no schedule.
					</p>
				</TabsContent>
			</Tabs>
		</div>
	),
};
