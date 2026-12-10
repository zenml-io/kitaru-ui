/**
 * The members table's columns. `defaultWidth: 0` marks the slack column that
 * takes the room left over.
 */
export const memberColumns = [
	{ key: "name", label: "Name", defaultWidth: 0 },
	{ key: "status", label: "Status", defaultWidth: 120 },
	{ key: "createdAt", label: "Created", defaultWidth: 144 },
] as const;

export type MemberColumnKey = (typeof memberColumns)[number]["key"];
