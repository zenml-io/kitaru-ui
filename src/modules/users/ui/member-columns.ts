/**
 * The members table's columns. `defaultWidth: 0` marks the slack column that
 * takes the room left over; `reveal` is the table width a column appears at
 * (the prototype's `xl` and `2xl`).
 */
export const memberColumns = [
	{ key: "name", label: "Name", defaultWidth: 0, reveal: 0 },
	{ key: "status", label: "Status", defaultWidth: 120, reveal: 576 },
	{ key: "createdAt", label: "Created", defaultWidth: 128, reveal: 672 },
] as const;

export type MemberColumnKey = (typeof memberColumns)[number]["key"];
