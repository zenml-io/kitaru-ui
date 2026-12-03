import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Property, PropertyList } from "@zenml/hashi/components/PropertyList";
import { SETTINGS_NAV_GROUPS } from "../../storybook/fixtures";

import { SettingsNav } from "./SettingsNav";

const meta = {
	title: "Components/SettingsNav",
	component: SettingsNav,
	args: { groups: SETTINGS_NAV_GROUPS },
	render: (args) => (
		<div className="w-[247px] bg-secondary">
			<SettingsNav {...args} />
		</div>
	),
} satisfies Meta<typeof SettingsNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("navigation", { name: "Settings" })
		).toBeVisible();
		await expect(canvas.getAllByRole("button")).toHaveLength(26);
		await expect(
			canvas.getByRole("button", { name: "General", current: "page" })
		).toBeVisible();
	},
};

export const Filtered: Story = {
	play: async ({ canvas, userEvent }) => {
		const filter = canvas.getByRole("textbox", { name: "Filter settings" });
		await userEvent.type(filter, "mem");
		await expect(canvas.getAllByRole("button")).toHaveLength(3);
		await expect(
			canvas.getAllByRole("button", { name: "Members" })
		).toHaveLength(3);
		await expect(canvas.queryByText("Account")).not.toBeInTheDocument();
		await userEvent.clear(filter);
		await expect(canvas.getAllByRole("button")).toHaveLength(26);
		await expect(canvas.getByText("Account")).toBeVisible();
		await userEvent.type(filter, " MEM ");
		await expect(
			canvas.getAllByRole("button", { name: "Members" })
		).toHaveLength(3);
		await expect(canvas.getAllByRole("button")).toHaveLength(3);
	},
};

export const Empty: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(canvas.getByRole("textbox"), "zzz");
		await expect(canvas.getByText("No matching settings")).toBeVisible();
		await expect(canvas.queryAllByRole("button")).toHaveLength(0);
		for (const group of SETTINGS_NAV_GROUPS) {
			await expect(canvas.queryByText(group.heading)).not.toBeInTheDocument();
		}
	},
};

export const LinksAndActions: Story = {
	args: {
		groups: [
			{
				heading: "Account",
				items: [
					{ label: "Profile", href: "#profile", current: true },
					{ label: "Access tokens", onSelect: fn() },
					{
						label: "Authorized devices",
						render: <a href="#devices" data-router-link="" />,
					},
				],
			},
		],
	},
	play: async ({ args, canvas, userEvent }) => {
		await expect(canvas.getByRole("link", { name: "Profile" })).toHaveAttribute(
			"href",
			"#profile"
		);
		await expect(canvas.getByRole("link", { name: "Profile" })).toHaveAttribute(
			"aria-current",
			"page"
		);
		await expect(
			canvas.getByRole("link", { name: "Authorized devices" })
		).toHaveAttribute("data-router-link");
		const action = canvas.getByRole("button", { name: "Access tokens" });
		await expect(action).not.toHaveAttribute("aria-current");
		await userEvent.click(action);
		await userEvent.keyboard("{Enter}");
		await expect(args.groups[0]!.items[1]!.onSelect).toHaveBeenCalledTimes(2);
	},
};

export const ScopeSlot: Story = {
	args: {
		groups: [
			{
				heading: "Workspace",
				scopeSlot: (
					<button type="button" className="font-medium text-foreground">
						ml-platform
					</button>
				),
				items: [{ label: "General", current: true }],
			},
		],
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Workspace")).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "ml-platform" })
		).toBeVisible();
	},
};

export const CustomLabels: Story = {
	args: {
		groups: [],
		"aria-label": "Workspace settings",
		filterLabel: "Find a setting",
		emptyLabel: "No settings available",
	},
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("navigation", { name: "Workspace settings" })
		).toBeVisible();
		await expect(
			canvas.getByRole("textbox", { name: "Find a setting" })
		).toBeVisible();
		await expect(canvas.getByText("No settings available")).toBeVisible();
	},
};

export const Composed: Story = {
	render: (args) => (
		<div className="flex w-[720px] items-stretch rounded-lg border border-border bg-card">
			<div className="w-[247px] shrink-0 border-r border-border bg-secondary">
				<SettingsNav {...args} />
			</div>
			<section className="flex-1 p-8" aria-labelledby="settings-heading">
				<h2
					id="settings-heading"
					className="mb-6 text-h20 font-medium text-foreground"
				>
					General
				</h2>
				<PropertyList variant="stacked" className="flex flex-col gap-6">
					<Property label="Name" value="prod" />
					<Property label="Organization" value="acme" />
					<Property label="Version" value="0.85.0" />
				</PropertyList>
			</section>
		</div>
	),
};

// 247px minus the nav's 24px padding gives a 223px target (+8px crop padding).
export const KaizenGeneral: Story = {
	render: (args) => (
		<div data-crop="nav" className="w-[247px] bg-secondary">
			<SettingsNav {...args} />
		</div>
	),
};
