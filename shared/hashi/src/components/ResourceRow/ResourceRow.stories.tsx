import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	BoxIcon,
	FileTextIcon,
	GitBranchIcon,
	PlugIcon,
	ZapIcon,
} from "lucide-react";
import { expect, fn } from "storybook/test";

import { Orb } from "../Orb/Orb";
import { StatusPill } from "../StatusPill/StatusPill";
import {
	ResourceList,
	ResourceRow,
	ResourceRowMeta,
	ResourceRowOrder,
} from "./ResourceRow";

const meta = {
	title: "Components/Bots/ResourceRow",
	component: ResourceRow,
	args: { name: "" },
	decorators: [
		(Story) => (
			<div className="flex w-[720px] flex-col gap-[46px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof ResourceRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const onAutomation = fn();

/** Paper 05 B1: the sections of a bot page */
export const BotSections: Story = {
	render: () => (
		<>
			<ResourceList title="Skills">
				<ResourceRow
					leading={<GitBranchIcon className="size-4" />}
					name="triage"
					detail="github.com/zenml-io/kitaru-skills"
					mono
					trailing={<ResourceRowMeta strong>main</ResourceRowMeta>}
				/>
				<ResourceRow
					leading={<FileTextIcon className="size-4" />}
					name="returns-policy"
					detail="Written here"
				/>
			</ResourceList>
			<ResourceList title="Tools">
				<ResourceRow
					leading={<PlugIcon className="size-4" />}
					name="kitaru"
					detail="kitaru-mcp --mode read-only"
					mono
				/>
			</ResourceList>
			<ResourceList title="Secrets">
				<ResourceRow leading={<ResourceRowOrder value={1} />} name="openai" />
				<ResourceRow
					leading={<ResourceRowOrder value={2} />}
					name="github-deploy"
				/>
			</ResourceList>
			<ResourceList title="Environment">
				<ResourceRow
					leading={<BoxIcon className="size-4" />}
					name="kitaru-demo"
					detail="github.com/acme/kitaru-demo"
					mono
				/>
			</ResourceList>
			<ResourceList title="Automations">
				<ResourceRow
					leading={<ZapIcon className="size-4" />}
					name="Morning check"
					detail="Every day at 06:00"
					trailing={<ResourceRowMeta>Next Tue 06:00 UTC</ResourceRowMeta>}
					onClick={onAutomation}
				/>
			</ResourceList>
			<ResourceList title="Recent chats">
				<ResourceRow
					leading={<Orb hue="sage" size={24} />}
					name="Refunds after a failed policy lookup"
					plain
					trailing={<StatusPill label="Working" tone="neutral" />}
					onClick={fn()}
				/>
				<ResourceRow
					leading={<Orb hue="sage" size={24} />}
					name="Billing escalations up"
					plain
					onClick={fn()}
				/>
			</ResourceList>
		</>
	),
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: /Morning check/ })
		);
		await expect(onAutomation).toHaveBeenCalledOnce();
		await expect(
			canvas.getByRole("region", { name: "Secrets" })
		).toBeInTheDocument();
	},
};

export const Empty: Story = {
	render: () => (
		<ResourceList
			title="Automations"
			empty={
				<p className="text-body text-tertiary-foreground">No automations yet</p>
			}
		>
			{null}
		</ResourceList>
	),
};
