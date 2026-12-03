import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { McpServerEditor, type McpServerDraft } from "./McpServerEditor";

const meta = {
	title: "Components/Bots/McpServerEditor",
	component: McpServerEditor,
	args: { servers: [], onChange: () => undefined },
	decorators: [
		(Story) => (
			<div className="w-[408px]">
				<Story />
			</div>
		),
	],
	render: (args) => {
		const [servers, setServers] = useState<McpServerDraft[]>(args.servers);
		return <McpServerEditor servers={servers} onChange={setServers} />;
	},
} satisfies Meta<typeof McpServerEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 05 B2 */
export const Filled: Story = {
	args: {
		servers: [
			{ name: "kitaru", command: "kitaru-mcp", args: "--mode read-only" },
		],
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Add MCP server" })
		);
		await expect(
			canvas.getAllByRole("textbox", { name: "Command" })
		).toHaveLength(2);
	},
};
