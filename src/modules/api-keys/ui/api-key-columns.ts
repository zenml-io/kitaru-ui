/**
 * The API keys table's columns. `defaultWidth: 0` marks the slack column that
 * takes the room left over.
 */
export const apiKeyColumns = [
	{ key: "name", label: "Name", defaultWidth: 0 },
	{ key: "active", label: "Active", defaultWidth: 72 },
	{ key: "lastUsedAt", label: "Last used", defaultWidth: 144 },
] as const;

export type ApiKeyColumnKey = (typeof apiKeyColumns)[number]["key"];
