import { useCallback, useEffect, useRef, useState } from "react";

type ResizableColumn = { key: string; defaultWidth: number };

/**
 * Column widths and the drag handler DataTable's `columnWidths` and
 * `getResizeHandler` take. A column with no default width (0) stays fluid
 * until it's dragged, then keeps the width it was dragged to. While a drag
 * runs, the handle carries `data-resizing` so it can stay drawn after the
 * pointer leaves it, and the page keeps the resize cursor.
 */
export function useResizableColumns(
	columns: readonly ResizableColumn[],
	{ min = 40, max = 600 }: { min?: number; max?: number } = {}
) {
	const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() =>
		Object.fromEntries(
			columns
				.filter((column) => column.defaultWidth > 0)
				.map((column) => [column.key, column.defaultWidth])
		)
	);
	const widths = useRef(columnWidths);
	const cleanup = useRef<(() => void) | null>(null);

	useEffect(() => {
		widths.current = columnWidths;
	});
	useEffect(() => () => cleanup.current?.(), []);

	const getResizeHandler = useCallback(
		/** `limit.max` caps this drag, for a table that has to keep room for its other columns */
		(key: string, limit: { max?: number } = {}) =>
			(event: React.MouseEvent) => {
				event.preventDefault();
				event.stopPropagation();
				const handle = event.currentTarget as HTMLElement;
				const startX = event.clientX;
				// A drag starts from what the column measures now: a fluid column,
				// or one stretched to take a table's spare width, isn't at its stored width
				const startWidth =
					handle.parentElement?.getBoundingClientRect().width ??
					widths.current[key] ??
					100;
				// A column already past the cap can still be dragged from where it is
				const ceiling = Math.max(min, startWidth, limit.max ?? max);
				const onMove = (move: MouseEvent) => {
					const width = Math.max(
						min,
						Math.min(ceiling, startWidth + move.clientX - startX)
					);
					setColumnWidths((previous) => ({ ...previous, [key]: width }));
				};
				const stop = () => {
					document.removeEventListener("mousemove", onMove);
					document.removeEventListener("mouseup", stop);
					delete handle.dataset.resizing;
					document.documentElement.style.removeProperty("cursor");
					document.documentElement.style.removeProperty("user-select");
					cleanup.current = null;
				};
				handle.dataset.resizing = "";
				document.documentElement.style.cursor = "col-resize";
				document.documentElement.style.userSelect = "none";
				document.addEventListener("mousemove", onMove);
				document.addEventListener("mouseup", stop);
				cleanup.current = stop;
			},
		[min, max]
	);

	return { columnWidths, getResizeHandler };
}
