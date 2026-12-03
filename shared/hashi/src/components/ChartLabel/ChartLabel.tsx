"use client";

import {
	useLayoutEffect,
	useRef,
	useState,
	type CSSProperties,
	type ReactNode,
} from "react";

import { cn } from "../../lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";

export interface ChartLabelProps {
	children: ReactNode;
	/** The full text for the tooltip, when `children` is not plain text */
	text?: string;
	className?: string;
	style?: CSSProperties;
}

/** A one-line chart label. When it is cut off, hovering it shows the full text. */
export function ChartLabel({
	children,
	text,
	className,
	style,
}: ChartLabelProps) {
	const ref = useRef<HTMLSpanElement>(null);
	const [clipped, setClipped] = useState(false);

	useLayoutEffect(() => {
		const node = ref.current;
		if (!node) return;
		const measure = () => setClipped(node.scrollWidth > node.clientWidth + 1);
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		return () => observer.disconnect();
	}, [children]);

	return (
		<Tooltip disabled={!clipped}>
			<TooltipTrigger
				render={
					<span
						ref={ref}
						data-slot="chart-label"
						className={cn("block min-w-0 truncate", className)}
						style={style}
					/>
				}
			>
				{children}
			</TooltipTrigger>
			<TooltipContent>{text ?? children}</TooltipContent>
		</Tooltip>
	);
}
