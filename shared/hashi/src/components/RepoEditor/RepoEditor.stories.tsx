import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { RepoEditor, type RepoDraft } from "./RepoEditor";

const meta = {
	title: "Components/Settings/RepoEditor",
	component: RepoEditor,
	args: { repos: [], onChange: () => undefined },
	decorators: [
		(Story) => (
			<div className="w-[408px]">
				<Story />
			</div>
		),
	],
	render: (args) => {
		const [repos, setRepos] = useState<RepoDraft[]>(args.repos);
		return <RepoEditor repos={repos} onChange={setRepos} />;
	},
} satisfies Meta<typeof RepoEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 06 S2: the path placeholder follows the URL */
export const Filled: Story = {
	args: {
		repos: [{ url: "https://github.com/acme/kitaru-demo", ref: "", path: "" }],
	},
	play: async ({ canvas, userEvent }) => {
		await expect(canvas.getByRole("textbox", { name: "Path" })).toHaveAttribute(
			"placeholder",
			"kitaru-demo"
		);
		await userEvent.click(
			canvas.getByRole("button", { name: "Add repository" })
		);
		await expect(canvas.getAllByRole("textbox", { name: "URL" })).toHaveLength(
			2
		);
	},
};

export const Empty: Story = {};
