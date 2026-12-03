import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";

import { CommandCard } from "../CommandCard/CommandCard";
import { DiffView } from "../DiffView/DiffView";
import { OutputRow, type OutputKind } from "../OutputRow/OutputRow";
import { SandboxBar } from "../SandboxBar/SandboxBar";
import { OutputsDock } from "./OutputsDock";

const tabs = [
	{ value: "changes", label: "Changes" },
	{ value: "outputs", label: "Outputs" },
	{ value: "commands", label: "Commands" },
	{ value: "screens", label: "Screens" },
];

const outputs: {
	id: string;
	kind: OutputKind;
	title: string;
	time: string;
	mono?: boolean;
}[] = [
	{
		id: "summary",
		kind: "text",
		title: "Policy lookup summary",
		time: "09:02",
	},
	{
		id: "task",
		kind: "task",
		title: "Escalate 8 refunds to support",
		time: "09:03",
	},
	{
		id: "categories",
		kind: "categorical",
		title: "Refunds without a policy match",
		time: "09:04",
	},
	{
		id: "buckets",
		kind: "binned",
		title: "Refund amounts by bucket",
		time: "09:05",
	},
	{
		id: "change",
		kind: "code_change",
		title: "returns_agent/agent.py",
		time: "09:07",
		mono: true,
	},
	{
		id: "compare",
		kind: "comparison",
		title: "Before and after the fix",
		time: "09:09",
	},
	{ id: "pr", kind: "link", title: "PR #412", time: "09:12" },
];

const diff = [
	"@@ -110,5 +110,5 @@",
	" try:",
	"     policy = lookup_policy(order.id, timeout=10)",
	" except PolicyLookupTimeout:",
	'-    return issue_refund(order, reason="policy_unavailable")',
	'+    return escalate(order, reason="policy_unavailable")',
	" return decide_refund(order, policy)",
].join("\n");

const onClose = fn();

function Dock({ initialTab = "outputs" }: { initialTab?: string }) {
	const [tab, setTab] = useState(initialTab);
	const [open, setOpen] = useState<string | null>(null);
	const [last, setLast] = useState<string | null>(null);
	const output = outputs.find((item) => item.id === open);
	return (
		<OutputsDock
			tabs={tabs}
			tab={tab}
			onTabChange={setTab}
			onClose={onClose}
			viewer={
				output && {
					key: output.id,
					title: output.mono ? (
						<span className="font-mono">{output.title}</span>
					) : (
						output.title
					),
					onBack: () => setOpen(null),
				}
			}
			footer={<SandboxBar variant="panel" status="asleep" onWake={fn()} />}
		>
			{output ? (
				<div className="px-4 py-5">
					<DiffView diff={diff} label={output.title} />
				</div>
			) : tab === "commands" ? (
				<div className="flex flex-col gap-3 p-4">
					<CommandCard
						time="09:07"
						cwd="~/work/returns-agent"
						command="pytest tests/test_refunds.py -q"
						output="12 passed in 1.84s"
					/>
				</div>
			) : (
				<ul className="flex flex-col gap-1 p-4">
					{outputs.map((item) => (
						<li key={item.id}>
							<OutputRow
								kind={item.kind}
								title={item.title}
								mono={item.mono}
								meta={item.time}
								selected={item.id === last}
								onClick={() => {
									setLast(item.id);
									setOpen(item.id);
								}}
							/>
						</li>
					))}
				</ul>
			)}
		</OutputsDock>
	);
}

const meta = {
	title: "Components/Dock/OutputsDock",
	component: OutputsDock,
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => (
			<div className="w-[440px] border-l border-border" style={{ height: 640 }}>
				<Story />
			</div>
		),
	],
	render: () => <Dock />,
} satisfies Meta<typeof OutputsDock>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Outputs tab (Paper 07 C8, list) */
export const List: Story = {
	args: { tabs, tab: "outputs", onTabChange: fn(), onClose, children: null },
};

/** Open an output, then go back: the header swaps and the row keeps its ground (Paper 07 C8) */
export const OpenAndBack: Story = {
	args: List.args,
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: /returns_agent\/agent.py/ })
		);
		const back = canvas.getByRole("button", { name: "Back to outputs" });
		await waitFor(() => expect(back).toHaveFocus());
		// The body fades in from transparent
		await waitFor(() =>
			expect(
				canvas.getByRole("figure", { name: "returns_agent/agent.py" })
			).toBeVisible()
		);
		await userEvent.click(back);
		await expect(canvas.getByRole("tab", { name: "Outputs" })).toHaveAttribute(
			"aria-selected",
			"true"
		);
		await expect(
			canvas.getByRole("button", { name: /returns_agent\/agent.py/ })
		).toHaveAttribute("aria-current");
	},
};

/** A viewer with header actions, like the Screens stepper (Paper 07 C6) */
export const ViewerActions: Story = {
	args: List.args,
	render: () => (
		<OutputsDock
			tabs={tabs}
			tab="screens"
			onTabChange={fn()}
			onClose={onClose}
			viewer={{
				key: "screen-1",
				title: "kitaru.acme.dev/meridian/sessions/s-1182",
				onBack: fn(),
				actions: (
					<span className="text-label text-tertiary-foreground">1 of 2</span>
				),
			}}
		>
			<div className="p-4" />
		</OutputsDock>
	),
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("banner")).toHaveTextContent("1 of 2");
	},
};

export const Commands: Story = {
	args: List.args,
	render: () => <Dock initialTab="commands" />,
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("tab", { name: "Outputs" }));
		await expect(canvas.getByRole("tabpanel")).toHaveTextContent(
			"Policy lookup summary"
		);
	},
};
