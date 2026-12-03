/**
 * The columns a list table shows: those not hidden and revealed at `width`,
 * dropping from the end until they fit beside `lanes`, the fixed lanes' width.
 * `slack` is the column that takes the room left over.
 */
export function fitListColumns<
	Column extends { key: string; defaultWidth: number; reveal: number },
>(
	columns: readonly Column[],
	{
		hidden,
		width,
		columnWidths,
		lanes,
	}: {
		hidden: ReadonlySet<string>;
		width: number;
		columnWidths: Record<string, number | undefined>;
		lanes: number;
	}
) {
	const shown = columns.filter(
		(column) => !hidden.has(column.key) && width >= column.reveal
	);
	const occupied = () =>
		shown.reduce(
			(sum, column) =>
				sum + (columnWidths[column.key] ?? (column.defaultWidth || 160)),
			lanes
		);
	for (let index = shown.length - 1; index > 0 && occupied() > width; index--)
		shown.splice(index, 1);
	const slack =
		shown.find(
			(column) =>
				column.defaultWidth === 0 && columnWidths[column.key] === undefined
		) ?? shown.at(-1);
	return { shown, slack };
}
