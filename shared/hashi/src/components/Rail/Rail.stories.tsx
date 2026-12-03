import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { Avatar, AvatarFallback } from "@zenml/hashi/primitives/avatar";

import { WorkspaceAvatar } from "@zenml/hashi/components/WorkspaceAvatar";
import {
	Activity,
	Bot,
	Cpu,
	House,
	Layers,
	ListChecks,
	Ruler,
	SlidersVertical,
	Zap,
} from "lucide-react";

import {
	Rail,
	RailAccount,
	RailDivider,
	RailGap,
	RailGroup,
	RailItem,
	RailOrg,
	RailSpacer,
	RailWorkspace,
	RailWorkspaceSwitch,
} from "./Rail";

/* Story-only. The prototype's rail glyphs use older lucide geometry (a path
   where lucide-react draws a polyline, arcs written compactly), so none of
   them has a same-path twin in lucide-react. */
function Glyph({ children }: { children: ReactNode }) {
	return (
		<svg
			width={20}
			height={20}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
		>
			{children}
		</svg>
	);
}

const InboxIcon = () => (
	<Glyph>
		<path d="M2 12h4l2 3h8l2-3h4M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z" />
	</Glyph>
);

const ChatsIcon = () => (
	<Glyph>
		<path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
	</Glyph>
);

const BotIcon = () => (
	<Glyph>
		<rect x="4" y="8" width="16" height="12" rx="3" />
		<path d="M12 8V4M9 13v1M15 13v1" />
	</Glyph>
);

const ZapIcon = () => (
	<Glyph>
		<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
	</Glyph>
);

const PipelineIcon = () => (
	<Glyph>
		<path d="M6 3v12M18 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM18 9a9 9 0 01-9 9" />
	</Glyph>
);

const RunsIcon = () => (
	<Glyph>
		<circle cx="12" cy="12" r="9" />
		<path d="M10 8.5l5 3.5-5 3.5v-7z" />
	</Glyph>
);

const ModelIcon = () => (
	<Glyph>
		<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8" />
	</Glyph>
);

const ArtifactIcon = () => (
	<Glyph>
		<path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
	</Glyph>
);

const DeploymentIcon = () => (
	<Glyph>
		<circle cx="12" cy="12" r="9" />
		<path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
	</Glyph>
);

const InfraIcon = () => (
	<Glyph>
		<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
	</Glyph>
);

const SettingsIcon = () => (
	<Glyph>
		<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />
	</Glyph>
);

const meta: Meta<typeof Rail> = {
	title: "Components/Rail",
	component: Rail,
	args: { label: "Main" },
	parameters: { layout: "centered" },
};

export default meta;
type Story = StoryObj<typeof Rail>;

/* Kaizen's items, labels and G chords come from the app; they live here only
   to draw the rail the way its screens do. */
function OrgTile() {
	return (
		<button
			type="button"
			aria-label="acme, Switch organization"
			className="grid size-10 shrink-0 place-items-center rounded-lg bg-card shadow-(--shadow-active) transition-[scale] duration-(--motion-feedback) ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.96]"
		>
			<span
				aria-hidden
				className="grid size-7 place-items-center rounded-[7px] bg-primary text-body font-bold text-primary-foreground"
			>
				A
			</span>
		</button>
	);
}

function UserAvatar() {
	return (
		<button
			type="button"
			aria-label="Zuri Negrín, Account"
			className="mt-1.5 grid size-8 shrink-0 place-items-center rounded-full transition-[scale] duration-(--motion-feedback) ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.96]"
		>
			<Avatar>
				<AvatarFallback tint={0}>Z</AvatarFallback>
			</Avatar>
		</button>
	);
}

function KaizenItems({
	active = "bots",
	inboxDot = false,
}: {
	active?: string;
	inboxDot?: boolean;
}) {
	return (
		<>
			<OrgTile />
			<RailGap />
			<RailItem
				label="Home"
				icon={<InboxIcon />}
				keys={["G", "H"]}
				active={active === "home"}
				dot={inboxDot}
			/>
			<RailItem
				label="Chats"
				icon={<ChatsIcon />}
				active={active === "chats"}
			/>
			<RailItem
				label="Bots"
				icon={<BotIcon />}
				keys={["G", "B"]}
				active={active === "bots"}
			/>
			<RailItem
				label="Automations"
				icon={<ZapIcon />}
				keys={["G", "A"]}
				active={active === "automations"}
			/>
			<RailDivider />
			<RailItem
				label="Pipelines"
				icon={<PipelineIcon />}
				keys={["G", "P"]}
				active={active === "pipelines"}
			/>
			<RailItem
				label="Runs"
				icon={<RunsIcon />}
				keys={["G", "R"]}
				active={active === "runs"}
			/>
			<RailItem
				label="Models"
				icon={<ModelIcon />}
				keys={["G", "M"]}
				active={active === "models"}
			/>
			<RailItem
				label="Artifacts"
				icon={<ArtifactIcon />}
				active={active === "artifacts"}
			/>
			<RailItem
				label="Deployments"
				icon={<DeploymentIcon />}
				keys={["G", "D"]}
				active={active === "deployments"}
			/>
			<RailSpacer />
			<RailItem
				label="Infra"
				icon={<InfraIcon />}
				keys={["G", "I"]}
				active={active === "infra"}
			/>
			<RailItem
				label="Settings"
				icon={<SettingsIcon />}
				keys={["G", "S"]}
				active={active === "settings"}
			/>
			<UserAvatar />
		</>
	);
}

export const Default: Story = {
	render: (args) => (
		<div className="flex h-[900px] bg-background">
			<Rail {...args}>
				<KaizenItems inboxDot />
			</Rail>
		</div>
	),
};

/** A short window scrolls the rail instead of clipping its foot. */
export const Short: Story = {
	render: (args) => (
		<div className="flex h-[480px] bg-background">
			<Rail {...args}>
				<KaizenItems />
			</Rail>
		</div>
	),
};

/** Rest, active, and the attention dot on each; disabled, with its tooltip saying why. */
export const States: Story = {
	render: (args) => (
		<div className="bg-background py-2">
			<Rail {...args}>
				<RailItem label="Rest" icon={<ChatsIcon />} />
				<RailItem label="Active" icon={<BotIcon />} active />
				<RailItem label="With dot" icon={<InboxIcon />} dot />
				<RailItem label="Active with dot" icon={<InboxIcon />} active dot />
				<RailItem
					label="Disabled"
					icon={<ChatsIcon />}
					disabled
					note="Open a project first"
				/>
			</Rail>
		</div>
	),
};

export const Tooltip: Story = {
	render: (args) => (
		<div className="flex h-[900px] bg-background">
			<Rail {...args}>
				<KaizenItems />
			</Rail>
		</div>
	),
	play: async ({ canvas, userEvent }) => {
		await userEvent.hover(canvas.getByRole("button", { name: "Bots" }));
		await waitFor(() => {
			const tip = document.querySelector('[data-slot="tooltip-content"]');
			expect(tip).toHaveTextContent("Bots");
			const keys = [...(tip?.querySelectorAll("kbd") ?? [])].map(
				(key) => key.textContent
			);
			expect(keys).toEqual(["G", "B"]);
		});
	},
};

/** Bots active, cropped to the 64px strip of the Kaizen reference. */
export const KaizenRail: Story = {
	parameters: { layout: "fullscreen" },
	render: (args) => (
		<div data-crop="rail" className="flex h-[900px] w-16 bg-background">
			<Rail {...args}>
				<KaizenItems />
			</Rail>
		</div>
	),
};

/**
 * The workspace tile heads its product's items: a ZenML workspace lists
 * pipelines and runs, a Kitaru one lists agents and evaluators. The avatar
 * opens the workspace; the chevron opens the app's switcher.
 */
export const Workspaces: Story = {
	render: (args) => (
		<div className="flex gap-8 bg-background py-2">
			<Rail {...args} label="ZenML workspace">
				<RailGroup label="prod">
					<RailWorkspace
						label="prod"
						avatar={
							<WorkspaceAvatar
								size="default"
								workspace={{ slug: "prod", type: "zenml", name: "prod" }}
							/>
						}
						switcher={<RailWorkspaceSwitch aria-label="Switch workspace" />}
					/>
					<RailItem label="Pipelines" icon={<PipelineIcon />} />
					<RailItem label="Runs" icon={<RunsIcon />} active />
					<RailItem label="Models" icon={<ModelIcon />} />
				</RailGroup>
			</Rail>
			<Rail {...args} label="Kitaru workspace">
				<RailGroup label="support-agents">
					<RailWorkspace
						label="support-agents"
						avatar={
							<WorkspaceAvatar
								size="default"
								workspace={{
									slug: "support-agents",
									type: "kitaru",
									name: "support-agents",
								}}
							/>
						}
						switcher={<RailWorkspaceSwitch aria-label="Switch workspace" />}
					/>
					<RailItem label="Agents" icon={<Activity size={20} />} active />
					<RailItem label="Evaluators" icon={<Ruler size={20} />} />
					<RailItem label="Workers" icon={<Cpu size={20} />} />
					<RailItem label="Jobs" icon={<ListChecks size={20} />} />
				</RailGroup>
			</Rail>
		</div>
	),
	play: async ({ canvas }) => {
		const groups = canvas.getAllByRole("group");
		await expect(
			groups.map((group) => group.getAttribute("aria-label"))
		).toEqual(["prod", "support-agents"]);
		await expect(
			canvas.getByRole("button", { name: "support-agents" })
		).toBeVisible();
		await expect(
			canvas.getAllByRole("button", { name: "Switch workspace" })
		).toHaveLength(2);
	},
};

function OrgLetter() {
	return (
		<span
			aria-hidden
			className="grid size-7 place-items-center rounded-[7px] bg-primary text-body font-bold text-primary-foreground"
		>
			A
		</span>
	);
}

function AccountAvatar() {
	return (
		<Avatar>
			<AvatarFallback tint={0}>Z</AvatarFallback>
		</Avatar>
	);
}

/** Without a workspace in view, a single tile opens the workspace switcher. */
export const Organization: Story = {
	render: (args) => (
		<div className="flex h-[600px] bg-background">
			<Rail {...args}>
				<RailOrg label="acme" mark={<OrgLetter />} />
				<RailGap />
				<RailItem label="Home" icon={<House size={20} />} />
				<RailItem label="Bots" icon={<Bot size={20} />} active />
				<RailItem label="Automations" icon={<Zap size={20} />} />
				<RailDivider />
				<RailItem label="Workspaces" icon={<Layers size={20} />} />
				<RailSpacer />
				<RailItem label="Settings" icon={<SlidersVertical size={20} />} />
				<RailAccount label="Zuri Negrín, Account" avatar={<AccountAvatar />} />
			</Rail>
		</div>
	),
};

/** `render` draws a tile as a link, so routes keep their link semantics. */
export const AsLinks: Story = {
	render: (args) => (
		<div className="bg-background py-2">
			<Rail {...args}>
				<RailItem
					label="Home"
					icon={<House size={20} />}
					render={<a href="#home" />}
				/>
				<RailItem
					label="Bots"
					icon={<Bot size={20} />}
					render={<a href="#bots" />}
					active
				/>
			</Rail>
		</div>
	),
	play: async ({ canvas }) => {
		const bots = canvas.getByRole("link", { name: "Bots" });
		await expect(bots).toHaveAttribute("href", "#bots");
		await expect(bots).toHaveAttribute("aria-current", "page");
		await expect(
			canvas.getByRole("link", { name: "Home" })
		).not.toHaveAttribute("aria-current");
	},
};
