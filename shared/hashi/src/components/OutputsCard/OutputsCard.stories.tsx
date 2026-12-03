import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DiffCount } from "../DiffCount/DiffCount";
import { DockSection, DockSectionCount } from "../DockSection/DockSection";
import { OutputRow } from "../OutputRow/OutputRow";
import { ProgressSteps } from "../ProgressSteps/ProgressSteps";
import { SandboxBar } from "../SandboxBar/SandboxBar";
import { OutputsCard } from "./OutputsCard";

const ssh = "ssh chat-3f9a2c1e@ssh.acme.dev";

const meta = {
	title: "Components/Dock/OutputsCard",
	component: OutputsCard,
	args: { "aria-label": "Outputs" },
} satisfies Meta<typeof OutputsCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A chat at work: progress open, the rest folded, the sandbox live (Paper 07 A1) */
export const Working: Story = {
	render: (args) => (
		<OutputsCard {...args}>
			<DockSection
				title="Progress"
				meta={<DockSectionCount value="2 of 4" />}
				defaultOpen
			>
				<ProgressSteps
					label="Progress"
					steps={[
						{
							id: "1",
							label: "Picked 40 past good sessions as a regression set",
							state: "done",
						},
						{
							id: "2",
							label: "Changed the timeout fallback in returns_agent/agent.py",
							state: "done",
						},
						{
							id: "3",
							label: "Replaying 48 sessions",
							state: "current",
							meta: "31 of 48",
						},
						{
							id: "4",
							label: "Open a draft PR with the before and after",
							state: "pending",
						},
					]}
				/>
			</DockSection>
			<DockSection title="Changes" meta={<DiffCount added={9} removed={2} />}>
				<span />
			</DockSection>
			<DockSection title="Outputs" meta={<DockSectionCount value={7} />}>
				<span />
			</DockSection>
			<DockSection title="Commands" meta={<DockSectionCount value={3} live />}>
				<span />
			</DockSection>
			<SandboxBar variant="card" status="live" ssh={ssh} />
		</OutputsCard>
	),
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("complementary", { name: "Outputs" })
		).toBeVisible();
	},
};

/** A chat waiting on a decision: changes open (Paper 07 A2) */
export const NeedsYou: Story = {
	render: (args) => (
		<OutputsCard {...args}>
			<DockSection
				title="Changes"
				meta={<DiffCount added={9} removed={2} />}
				defaultOpen
			>
				<div className="flex flex-col gap-1">
					<OutputRow
						variant="tile"
						kind="pull_request"
						title="PR #412"
						meta={
							<>
								<DiffCount added={9} removed={2} />
								<span>· 1 file</span>
							</>
						}
					/>
					<OutputRow
						variant="tile"
						kind="code_change"
						title="returns_agent/agent.py"
						mono
						meta={<DiffCount added={9} removed={2} />}
					/>
				</div>
			</DockSection>
			<DockSection title="Outputs" meta={<DockSectionCount value={7} />}>
				<span />
			</DockSection>
			<DockSection title="Commands" meta={<DockSectionCount value={3} />}>
				<span />
			</DockSection>
			<SandboxBar variant="card" status="live" ssh={ssh} />
		</OutputsCard>
	),
};

/** A settled chat with its sandbox asleep (Paper 07 A3) */
export const Asleep: Story = {
	render: (args) => (
		<OutputsCard {...args}>
			<DockSection title="Outputs" meta={<DockSectionCount value={7} />}>
				<span />
			</DockSection>
			<DockSection title="Commands" meta={<DockSectionCount value={3} />}>
				<span />
			</DockSection>
			<SandboxBar variant="card" status="asleep" />
		</OutputsCard>
	),
};
