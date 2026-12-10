/**
 * The columns a list table shows: every one not hidden. A list wider than its
 * page scrolls sideways; columns only leave through the Columns menu.
 * `slack` is the unsized `defaultWidth: 0` column that takes the room left
 * over; once every shown column has an explicit width it is `undefined` so
 * `DataTable` absorbs spare width with a trailing filler lane instead of
 * taking over the last data column.
 */
export function fitListColumns<
	Column extends { key: string; defaultWidth: number },
>(
	columns: readonly Column[],
	{
		hidden,
		columnWidths,
	}: {
		hidden: ReadonlySet<string>;
		columnWidths: Record<string, number | undefined>;
	}
) {
	const shown = columns.filter((column) => !hidden.has(column.key));
	const slack = shown.find(
		(column) =>
			column.defaultWidth === 0 && columnWidths[column.key] === undefined
	);
	return { shown, slack };
}
