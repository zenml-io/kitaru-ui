/**
 * The API keys table's columns. `defaultWidth: 0` marks the slack column that
 * takes the room left over; `reveal` is the table width a column appears at
 * (the prototype's `xl`).
 */
export const apiKeyColumns = [
	{ key: "name", label: "Name", defaultWidth: 0, reveal: 0 },
	{ key: "lastUsedAt", label: "Last used", defaultWidth: 144, reveal: 576 },
	{ key: "active", label: "Active", defaultWidth: 72, reveal: 0 },
] as const;

export type ApiKeyColumnKey = (typeof apiKeyColumns)[number]["key"];
