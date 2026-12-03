import {
	EditorCard,
	EditorGroup,
	EditorHead,
	EditorInput,
	useRowKeys,
} from "../EditorCard/EditorCard";

/** An MCP server as typed: `args` is the API's list joined by spaces */
export interface McpServerDraft {
	name: string;
	command: string;
	args: string;
}

const copy = {
	group: "MCP servers",
	name: "Name",
	command: "Command",
	args: "Args",
	add: "Add MCP server",
	remove: (name: string) => (name ? `Remove ${name}` : "Remove server"),
};

export interface McpServerEditorProps {
	servers: McpServerDraft[];
	onChange: (servers: McpServerDraft[]) => void;
	labels?: Partial<typeof copy>;
}

/** A bot's tools (Paper 05 B2): MCP servers started in its environment. */
export function McpServerEditor({
	servers,
	onChange,
	labels,
}: McpServerEditorProps) {
	const text = { ...copy, ...labels };
	const rows = useRowKeys(servers.length);
	const update = (index: number, change: Partial<McpServerDraft>) =>
		onChange(
			servers.map((server, at) =>
				at === index ? { ...server, ...change } : server
			)
		);
	return (
		<div data-slot="mcp-server-editor">
			<EditorGroup
				listLabel={text.group}
				addLabel={text.add}
				onAdd={() =>
					onChange([...servers, { name: "", command: "", args: "" }])
				}
			>
				{servers.map((server, index) => (
					<EditorCard key={rows.keys[index]}>
						<EditorHead
							removeLabel={text.remove(server.name)}
							onRemove={() => {
								rows.removed(index);
								onChange(servers.filter((_, at) => at !== index));
							}}
						>
							<EditorInput
								label={text.name}
								value={server.name}
								onChange={(name) => update(index, { name })}
							/>
						</EditorHead>
						<div className="flex gap-2">
							<EditorInput
								label={text.command}
								value={server.command}
								onChange={(command) => update(index, { command })}
							/>
							<EditorInput
								label={text.args}
								value={server.args}
								onChange={(args) => update(index, { args })}
							/>
						</div>
					</EditorCard>
				))}
			</EditorGroup>
		</div>
	);
}
