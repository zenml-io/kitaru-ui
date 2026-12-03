import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";
import { Input } from "@zenml/hashi/primitives/input";
import { CopyButton } from "@zenml/hashi/components/CopyButton";

import { DangerZone } from "../DangerZone/DangerZone";
import { SettingsCard, SettingsRow } from "./SettingsCard";

const ORG_ID = "0b9d4e6a-21c7-4f3e-9a58-c4e81f02d7b3";

function OrgLogo() {
	return (
		<div
			aria-hidden
			className="flex size-full items-center justify-center rounded-lg bg-primary text-xl/7 font-semibold text-primary-foreground"
		>
			A
		</div>
	);
}

function OrgRows() {
	return (
		<>
			<SettingsRow
				label="Logo"
				description="PNG or SVG, square"
				media={<OrgLogo />}
			>
				<Button type="button" variant="outline" size="sm">
					Upload
				</Button>
			</SettingsRow>
			<SettingsRow label="Name" htmlFor="org-name">
				<Input id="org-name" defaultValue="acme" />
			</SettingsRow>
			<SettingsRow label="Organization ID">
				<span className="grow font-mono text-body text-keycap">{ORG_ID}</span>
				<CopyButton
					text={ORG_ID}
					label="Copy organization ID"
					className="-my-1"
				/>
			</SettingsRow>
		</>
	);
}

const meta = {
	title: "Components/SettingsCard",
	component: SettingsCard,
	args: { children: <OrgRows /> },
	decorators: [
		(Story) => (
			<div className="w-[760px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof SettingsCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByLabelText("Name")).toHaveValue("acme");
		await expect(canvas.getByText(ORG_ID)).toBeVisible();
	},
};

/** A leading tile makes the label block grow and pushes the control right. */
export const WithMedia: Story = {
	args: {
		children: (
			<SettingsRow
				label="Logo"
				description="PNG or SVG, square"
				media={<OrgLogo />}
			>
				<Button type="button" variant="outline" size="sm">
					Upload
				</Button>
			</SettingsRow>
		),
	},
};

export const Controls: Story = {
	args: {
		children: (
			<>
				<SettingsRow
					label="Display name"
					htmlFor="display-name"
					description="Shown to teammates"
				>
					<Input id="display-name" defaultValue="Maya Chen" />
				</SettingsRow>
				<SettingsRow label="Workspace ID">
					<span className="grow font-mono text-body text-keycap">
						7c1e9f30-84a2-4d6b-b0e5-2a93d5c71f48
					</span>
					<CopyButton
						text="7c1e9f30-84a2-4d6b-b0e5-2a93d5c71f48"
						label="Copy workspace ID"
					/>
				</SettingsRow>
				<SettingsRow label="Billing contact">
					<span className="grow" />
					<Button type="button" variant="outline" size="sm">
						Change
					</Button>
				</SettingsRow>
			</>
		),
	},
};

/** A settings page section: the card, then the danger zone below it. */
export const Composed: Story = {
	render: (args) => (
		<div className="flex flex-col gap-6">
			<SettingsCard {...args} />
			<DangerZone
				description="Deletes acme, its workspaces and all their data."
				actionLabel="Delete organization"
			/>
		</div>
	),
};

export const KaizenOrg: Story = {
	render: (args) => (
		<div data-crop="settings" className="w-[760px]">
			<SettingsCard {...args} />
		</div>
	),
};
