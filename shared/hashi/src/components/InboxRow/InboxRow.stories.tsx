import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArchiveIcon, ExternalLinkIcon, PencilIcon } from "lucide-react";
import { expect, fn, screen, waitFor } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { Orb } from "../Orb/Orb";
import { StatusPill } from "../StatusPill/StatusPill";
import { SummaryList } from "../SummaryList/SummaryList";
import { InboxAnswered, InboxRow, InboxRowMenu } from "./InboxRow";

const meta = {
	title: "Components/Inbox/InboxRow",
	component: InboxRow,
	args: { leading: null, title: "", meta: "" },
	decorators: [
		(Story) => (
			<div className="w-[720px]">
				<SummaryList>
					<Story />
				</SummaryList>
			</div>
		),
	],
} satisfies Meta<typeof InboxRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const onOpen = fn();
const onAnswer = fn();
const onRename = fn();

const menu = (
	<InboxRowMenu
		label="More for this chat"
		items={[
			{ label: "Rename", icon: <PencilIcon />, onSelect: onRename },
			{ label: "Archive", icon: <ArchiveIcon />, onSelect: fn() },
			{ label: "Open in new tab", icon: <ExternalLinkIcon />, onSelect: fn() },
		]}
	/>
);

/** Paper 03 I1: a question with its options answered in place */
export const Question: Story = {
	args: {
		leading: <Orb hue="teal" size={32} />,
		title: "Backfill September before retraining?",
		meta: "Data Quality Checker · started by Nightly data check · 12m ago",
		status: <StatusPill label="Needs you" tone="attention" />,
		menu,
		onOpen,
		children: (
			<>
				{[
					"Backfill, then retrain",
					"Retrain on current data",
					"Skip this week",
				].map((option) => (
					<Button
						key={option}
						variant="outline"
						size="sm"
						onClick={() => onAnswer(option)}
					>
						{option}
					</Button>
				))}
			</>
		),
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Skip this week" })
		);
		await expect(onAnswer).toHaveBeenCalledWith("Skip this week");
		await expect(onOpen).not.toHaveBeenCalled();
		await userEvent.click(
			canvas.getByRole("button", {
				name: "Backfill September before retraining?",
			})
		);
		await expect(onOpen).toHaveBeenCalledOnce();
	},
};

/** Paper 03 I4: the answer sent, while the chat starts working again */
export const Answered: Story = {
	args: {
		leading: <Orb hue="teal" size={32} state="working" />,
		title: "Backfill September before retraining?",
		meta: "Data Quality Checker · started by Nightly data check · 12m ago",
		status: <StatusPill label="Working" tone="neutral" />,
		menu,
		onOpen,
		children: (
			<InboxAnswered
				label="Answered"
				answer="Backfill, then retrain"
				note="Sent as a message"
			/>
		),
	},
};

export const Failed: Story = {
	args: {
		leading: <Orb hue="cyan" size={32} />,
		title: "Proposing a cache for load_customers",
		meta: "Sandbox stopped during load_customers",
		error: true,
		status: <StatusPill label="Failed" tone="error" />,
		menu,
		onOpen,
	},
};

export const Done: Story = {
	args: {
		leading: <Orb hue="sage" size={32} />,
		title: "Morning check · Oct 15",
		meta: "Hulk · started by Morning check · 1d ago",
		status: <StatusPill label="Done" tone="neutral" done />,
		menu,
		onOpen,
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "More for this chat" })
		);
		await userEvent.click(
			await screen.findByRole("menuitem", { name: "Rename" })
		);
		await expect(onRename).toHaveBeenCalledOnce();
		// The menu closes before axe looks, so its focus guards are gone
		await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
	},
};

/** Writes in flight disable only the row's other write actions. */
export const UpdatePending: Story = {
	args: {
		...Done.args,
		menu: (
			<InboxRowMenu
				label="More for this chat"
				items={[
					{
						label: "Rename",
						icon: <PencilIcon />,
						onSelect: fn(),
						disabled: true,
					},
					{
						label: "Archive",
						icon: <ArchiveIcon />,
						onSelect: fn(),
						disabled: true,
					},
					{
						label: "Open in new tab",
						icon: <ExternalLinkIcon />,
						onSelect: fn(),
					},
				]}
			/>
		),
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "More for this chat" })
		);
		await expect(
			screen.getByRole("menuitem", { name: "Rename" })
		).toHaveAttribute("aria-disabled", "true");
		await expect(
			screen.getByRole("menuitem", { name: "Archive" })
		).toHaveAttribute("aria-disabled", "true");
		await userEvent.keyboard("{Escape}");
	},
};
