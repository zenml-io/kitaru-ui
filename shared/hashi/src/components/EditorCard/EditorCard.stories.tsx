import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import {
	EditorCard,
	EditorGroup,
	EditorHead,
	EditorInput,
	useRowKeys,
} from "./EditorCard";

const meta = {
	title: "Components/Bots/EditorCard",
	component: EditorCard,
	args: { children: null },
	decorators: [
		(Story) => (
			<div className="w-[408px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof EditorCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 05 B2: the card SkillEditor and McpServerEditor build on */
export const Group: Story = {
	render: () => {
		const [rows, setRows] = useState([
			{ name: "kitaru", command: "kitaru-mcp" },
		]);
		const keys = useRowKeys(rows.length);
		return (
			<EditorGroup
				listLabel="MCP servers"
				addLabel="Add MCP server"
				onAdd={() =>
					setRows((current) => [...current, { name: "", command: "" }])
				}
			>
				{rows.map((row, index) => (
					<EditorCard key={keys.keys[index]}>
						<EditorHead
							removeLabel={`Remove ${row.name || "server"}`}
							onRemove={() => {
								keys.removed(index);
								setRows((current) => current.filter((_, at) => at !== index));
							}}
						>
							<EditorInput
								label="Name"
								value={row.name}
								onChange={(name) =>
									setRows((current) =>
										current.map((item, at) =>
											at === index ? { ...item, name } : item
										)
									)
								}
							/>
						</EditorHead>
						<EditorInput
							label="Command"
							value={row.command}
							onChange={(command) =>
								setRows((current) =>
									current.map((item, at) =>
										at === index ? { ...item, command } : item
									)
								)
							}
						/>
					</EditorCard>
				))}
			</EditorGroup>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Add MCP server" })
		);
		await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove kitaru" })
		);
		await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
		// Focus moves to the card that took its place, then to Add once none are left
		await waitFor(() =>
			expect(
				canvas.getByRole("button", { name: "Remove server" })
			).toHaveFocus()
		);
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove server" })
		);
		await waitFor(() =>
			expect(
				canvas.getByRole("button", { name: "Add MCP server" })
			).toHaveFocus()
		);
	},
};
