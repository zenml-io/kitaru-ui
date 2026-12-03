import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor, within } from "storybook/test";

import { StatusPill } from "@zenml/hashi/components/StatusPill";
import { Button } from "@zenml/hashi/primitives/button";

import { AskToggle } from "@zenml/hashi/components/AskToggle";
import { WorkspaceAvatar } from "@zenml/hashi/components/WorkspaceAvatar";

import {
	PageHeader,
	PageHeaderScopeButton,
	PageHeaderSlash,
} from "./PageHeader";

const meta: Meta<typeof PageHeader> = {
	title: "Components/PageHeader",
	component: PageHeader,
	parameters: { layout: "padded" },
	args: {
		crumbs: [{ label: "Bots", onOpen: fn() }, { label: "Hulk" }],
		find: { label: "Find or ask", onOpen: fn() },
		ask: { hue: "sage", open: false, onToggle: fn() },
	},
	render: (args) => (
		<div className="@container w-[1366px] max-w-full bg-card">
			<PageHeader {...args} />
		</div>
	),
};

export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {};

export const WithActions: Story = {
	args: {
		crumbs: [{ label: "Automations" }],
		actions: <Button>New automation</Button>,
	},
};

export const WithPanel: Story = {
	args: {
		crumbs: [{ label: "Settings", onOpen: fn() }, { label: "Workspaces" }],
		panel: {
			shown: true,
			onToggle: fn(),
			hide: "Hide settings",
			show: "Show settings",
		},
	},
};

export const PanelHidden: Story = {
	args: {
		...WithPanel.args,
		panel: {
			shown: false,
			onToggle: fn(),
			hide: "Hide settings",
			show: "Show settings",
		},
	},
};

export const MonoCrumb: Story = {
	args: {
		crumbs: [
			{ label: "Runs", onOpen: fn() },
			{
				label: "churn_scoring #88",
				mono: true,
				after: (
					<StatusPill
						variant="execution"
						status="completed"
						label="Completed"
					/>
				),
			},
		],
	},
};

export const WithScope: Story = {
	args: {
		scope: (
			<Button variant="ghost" size="sm">
				Meridian
			</Button>
		),
		crumbs: [{ label: "Settings" }, { label: "Workspaces" }],
	},
};

export const Narrow: Story = {
	render: (args) => (
		<div className="@container w-[600px] max-w-full bg-card">
			<PageHeader {...args} />
		</div>
	),
};

export const NarrowScope: Story = {
	args: WithScope.args,
	render: (args) => (
		<div className="@container w-[480px] max-w-full bg-card">
			<PageHeader {...args} />
		</div>
	),
};

const openSessions = fn();

/** A narrow header with no scope keeps the first crumb and the page; the levels between fold into ⋯ */
export const NarrowFolded: Story = {
	args: {
		crumbs: [
			{ label: "Agents", onOpen: fn() },
			{ label: "meridian-support", mono: true, onOpen: fn() },
			{ label: "Sessions", onOpen: openSessions },
			{ label: "#0214", mono: true },
		],
	},
	render: (args) => (
		<div className="@container w-[480px] max-w-full bg-card">
			<PageHeader {...args} />
		</div>
	),
	play: async ({ canvas, userEvent }) => {
		await expect(canvas.queryByRole("button", { name: "Sessions" })).toBeNull();
		await userEvent.click(
			canvas.getByRole("button", { name: "Show hidden levels" })
		);
		const menu = await screen.findByRole("menu", {
			name: "Show hidden levels",
		});
		await expect(
			within(menu)
				.getAllByRole("menuitem")
				.map((item) => item.textContent)
		).toEqual(["meridian-support", "Sessions"]);
		await userEvent.click(
			within(menu).getByRole("menuitem", { name: "Sessions" })
		);
		await expect(openSessions).toHaveBeenCalled();
		// Picking a level closes the menu; let it finish before the a11y pass
		await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
	},
};

export const KaizenBotHeader: Story = {
	render: (args) => (
		<div
			data-crop="page-header"
			className="@container w-[1366px] max-w-full bg-card"
		>
			<PageHeader {...args} />
		</div>
	),
};

export const KaizenAutomationsHeader: Story = {
	args: WithActions.args,
	render: (args) => (
		<div
			data-crop="page-header"
			className="@container w-[1366px] max-w-full bg-card"
		>
			<PageHeader {...args} />
		</div>
	),
};

function SwitcherScope() {
	return (
		<>
			<PageHeaderScopeButton aria-label="Workspace prod, Switch workspace">
				<WorkspaceAvatar
					size="default"
					workspace={{ slug: "prod", type: "zenml", name: "prod" }}
					className="size-4.5 shrink-0 rounded-[5px]"
				/>
				<span className="min-w-0 truncate">prod</span>
			</PageHeaderScopeButton>
			<PageHeaderSlash />
			<PageHeaderScopeButton aria-label="Project forecasting, All projects">
				<span className="min-w-0 truncate">forecasting</span>
			</PageHeaderScopeButton>
		</>
	);
}

/** An app with routes: levels are links, the scope levels are switchers, and the app draws its own Ask toggle. */
export const LinkCrumbs: Story = {
	args: {
		scope: <SwitcherScope />,
		crumbs: [
			{ label: "Runs", render: <a href="#runs" /> },
			{ label: "churn_scoring #88", mono: true },
		],
		find: undefined,
		ask: <AskToggle hue="sage" open={false} onToggle={fn()} />,
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(
			"churn_scoring #88"
		);
		await expect(canvas.getByRole("link", { name: "Runs" })).toHaveAttribute(
			"href",
			"#runs"
		);
	},
};
