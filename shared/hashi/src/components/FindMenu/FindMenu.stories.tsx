import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";

import { PageHeaderScopeButton } from "@zenml/hashi/components/PageHeader";
import { PopoverTrigger } from "@zenml/hashi/primitives/popover";

import { FindMenu } from "./FindMenu";

const meta: Meta<typeof FindMenu> = {
	title: "Components/FindMenu",
	component: FindMenu,
	parameters: { layout: "centered" },
	args: {
		label: "All workspaces",
		placeholder: "Find workspace",
		empty: "No matches",
		trigger: (
			<PopoverTrigger
				render={<PageHeaderScopeButton aria-label="Switch workspace" />}
			>
				prod
			</PopoverTrigger>
		),
		items: [
			{
				id: "prod",
				label: "prod",
				group: "ZenML",
				checked: true,
				onSelect: fn(),
			},
			{
				id: "staging",
				label: "staging",
				group: "ZenML",
				muted: true,
				trail: (
					<span className="text-label text-tertiary-foreground">Paused</span>
				),
				onSelect: fn(),
			},
			{
				id: "support-agents",
				label: "support-agents",
				group: "Kitaru",
				onSelect: fn(),
			},
		],
		footer: [
			{ id: "all", label: "All workspaces", onSelect: fn() },
			{ id: "new", label: "New workspace", onSelect: fn() },
		],
	},
};

export default meta;
type Story = StoryObj<typeof FindMenu>;

export const Default: Story = {};

/** Typing filters the list; the footer rows stay. */
export const Filtering: Story = {
	play: async ({ canvas }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Switch workspace" })
		);
		const field = await screen.findByPlaceholderText("Find workspace");
		await userEvent.type(field, "supp");
		await waitFor(() => {
			expect(
				screen.getByRole("option", { name: "support-agents" })
			).toBeVisible();
			expect(screen.queryByRole("option", { name: "prod" })).toBeNull();
			expect(
				screen.getByRole("option", { name: "All workspaces" })
			).toBeVisible();
		});
	},
};
