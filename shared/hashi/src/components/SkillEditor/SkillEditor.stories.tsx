import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { SkillEditor, type SkillDraft } from "./SkillEditor";

const meta = {
	title: "Components/Bots/SkillEditor",
	component: SkillEditor,
	args: { skills: [], onChange: () => undefined },
	decorators: [
		(Story) => (
			<div className="w-[408px]">
				<Story />
			</div>
		),
	],
	render: (args) => {
		const [skills, setSkills] = useState<SkillDraft[]>(args.skills);
		return <SkillEditor skills={skills} onChange={setSkills} />;
	},
} satisfies Meta<typeof SkillEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 05 B2 */
export const Filled: Story = {
	args: {
		skills: [
			{
				type: "git",
				name: "triage",
				url: "https://github.com/zenml-io/kitaru-skills",
				ref: "main",
			},
			{
				type: "inline",
				name: "returns-policy",
				content: "Refund under $200 within 30 days. No policy found: escalate.",
			},
		],
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Write a skill" })
		);
		await expect(
			canvas.getAllByRole("textbox", { name: "SKILL.md" })
		).toHaveLength(2);
		// Removing a git skill keeps the written skill's own textarea, and focus stays in the list
		const written = canvas.getAllByRole("textbox", { name: "SKILL.md" })[0];
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove triage" })
		);
		await expect(
			canvas.queryByRole("textbox", { name: "Repository URL" })
		).toBeNull();
		await expect(canvas.getAllByRole("textbox", { name: "SKILL.md" })[0]).toBe(
			written
		);
		await waitFor(() =>
			expect(
				canvas.getByRole("button", { name: "Add git skill" })
			).toHaveFocus()
		);
	},
};

export const Empty: Story = {};
