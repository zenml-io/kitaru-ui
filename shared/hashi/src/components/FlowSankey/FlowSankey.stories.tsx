import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { FlowSankey } from "./FlowSankey";

const meta = {
	title: "Components/Charts/FlowSankey",
	component: FlowSankey,
	decorators: [
		(Story) => (
			<div className="w-[610px] max-w-full bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Where sessions went",
		onAsk: fn(),
		columns: [
			[{ id: "sessions", label: "Sessions", count: 214 }],
			[
				{
					id: "edit",
					label: "edit_order",
					count: 47,
					tone: "focus",
					mono: true,
				},
				{ id: "no-edit", label: "No order edit", count: 167 },
			],
			[
				{
					id: "skipped",
					label: "Policy check skipped",
					count: 31,
					tone: "focus",
				},
				{ id: "check", label: "check_refund_policy", count: 183, mono: true },
			],
			[
				{ id: "fail", label: "Fail", count: 27, tone: "bad" },
				{ id: "pass", label: "Pass", count: 187, tone: "good" },
			],
		],
		links: [
			{ source: "sessions", target: "edit", count: 47, tone: "focus" },
			{ source: "sessions", target: "no-edit", count: 167 },
			{ source: "edit", target: "skipped", count: 31, tone: "focus" },
			{ source: "edit", target: "check", count: 16 },
			{ source: "no-edit", target: "check", count: 167 },
			{ source: "skipped", target: "fail", count: 24, tone: "focus" },
			{ source: "skipped", target: "pass", count: 7 },
			{ source: "check", target: "fail", count: 3 },
			{ source: "check", target: "pass", count: 180 },
		],
	},
} satisfies Meta<typeof FlowSankey>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Paper card (S6 Flow) */
export const Default: Story = {
	play: async ({ canvas }) => {
		const chart = canvas.getByRole("figure", { name: "Where sessions went" });
		await expect(chart).toHaveTextContent(
			"edit_order to Policy check skipped: 31"
		);
		await expect(chart).toHaveTextContent("Policy check skipped to Fail: 24");
		await expect(
			canvas.getByRole("img", { name: "Sessions: 214" })
		).toBeVisible();
	},
};

export const TwoStages: Story = {
	args: {
		columns: [
			[{ id: "sessions", label: "Sessions", count: 214 }],
			[
				{
					id: "edit",
					label: "edit_order",
					count: 47,
					tone: "focus",
					mono: true,
				},
				{ id: "no-edit", label: "No order edit", count: 167 },
			],
			[
				{ id: "fail", label: "Fail", count: 27, tone: "bad" },
				{ id: "pass", label: "Pass", count: 187, tone: "good" },
			],
		],
		links: [
			{ source: "sessions", target: "edit", count: 47, tone: "focus" },
			{ source: "sessions", target: "no-edit", count: 167 },
			{ source: "edit", target: "fail", count: 24, tone: "focus" },
			{ source: "edit", target: "pass", count: 23 },
			{ source: "no-edit", target: "fail", count: 3 },
			{ source: "no-edit", target: "pass", count: 164 },
		],
	},
};

/** Five columns and eleven nodes: draws the first three stages and the eight largest nodes that fit */
export const AtLimit: Story = {
	args: {
		columns: [
			[{ id: "sessions", label: "Sessions", count: 214 }],
			[
				{ id: "lookup", label: "lookup_order", count: 120, mono: true },
				{
					id: "edit",
					label: "edit_order",
					count: 47,
					tone: "focus",
					mono: true,
				},
				{ id: "send", label: "send_reply", count: 30, mono: true },
				{ id: "refund", label: "issue_refund", count: 17, mono: true },
			],
			[
				{
					id: "skipped",
					label: "Policy check skipped",
					count: 31,
					tone: "focus",
				},
				{ id: "check", label: "check_refund_policy", count: 183, mono: true },
			],
			[
				{ id: "fail", label: "Fail", count: 27, tone: "bad" },
				{ id: "pass", label: "Pass", count: 160, tone: "good" },
				{ id: "other", label: "Other", count: 27 },
			],
			[{ id: "late", label: "send_reply", count: 10, mono: true }],
		],
		links: [
			{ source: "sessions", target: "lookup", count: 120 },
			{ source: "sessions", target: "edit", count: 47, tone: "focus" },
			{ source: "sessions", target: "send", count: 30 },
			{ source: "sessions", target: "refund", count: 17 },
			{ source: "lookup", target: "check", count: 120 },
			{ source: "edit", target: "skipped", count: 31, tone: "focus" },
			{ source: "edit", target: "check", count: 16 },
			{ source: "send", target: "check", count: 30 },
			{ source: "refund", target: "check", count: 17 },
			{ source: "skipped", target: "fail", count: 24, tone: "focus" },
			{ source: "skipped", target: "pass", count: 7 },
			{ source: "check", target: "fail", count: 3 },
			{ source: "check", target: "pass", count: 153 },
			{ source: "check", target: "other", count: 27 },
			{ source: "pass", target: "late", count: 10 },
		],
	},
	play: async ({ canvas }) => {
		const chart = canvas.getByRole("figure", { name: "Where sessions went" });
		await expect(chart).not.toHaveTextContent("issue_refund");
		await expect(chart).not.toHaveTextContent("Pass to send_reply");
	},
};

/** A middle stage with one node, and a zero link */
export const SingleNodeStage: Story = {
	args: {
		columns: [
			[{ id: "sessions", label: "Sessions", count: 214 }],
			[
				{
					id: "check",
					label: "check_refund_policy",
					count: 214,
					tone: "focus",
					mono: true,
				},
			],
			[
				{ id: "fail", label: "Fail", count: 27, tone: "bad" },
				{ id: "pass", label: "Pass", count: 187, tone: "good" },
				{ id: "skipped", label: "Policy check skipped", count: 0 },
			],
		],
		links: [
			{ source: "sessions", target: "check", count: 214, tone: "focus" },
			{ source: "check", target: "fail", count: 27, tone: "focus" },
			{ source: "check", target: "pass", count: 187 },
			{ source: "check", target: "skipped", count: 0 },
			{ source: "check", target: "missing", count: 4 },
		],
	},
};

export const LongLabels: Story = {
	args: {
		columns: [
			[
				{
					id: "sessions",
					label: "Sessions in the refund support queue",
					count: 214,
				},
			],
			[
				{
					id: "edit",
					label: "edit_order_with_manual_override",
					count: 47,
					tone: "focus",
					mono: true,
				},
				{ id: "no-edit", label: "No order edit before the refund", count: 167 },
			],
			[
				{
					id: "skipped",
					label: "Policy check skipped after the order edit",
					count: 31,
					tone: "focus",
				},
				{
					id: "check",
					label: "check_refund_policy_for_region",
					count: 183,
					mono: true,
				},
			],
			[
				{ id: "fail", label: "Fail", count: 27, tone: "bad" },
				{ id: "pass", label: "Pass", count: 187, tone: "good" },
			],
		],
	},
};
