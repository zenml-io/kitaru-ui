"use client";

import { ChartLabel } from "../ChartLabel/ChartLabel";
import { useId, useLayoutEffect, useState } from "react";

import {
	type ChartTone,
	chartFocusTextColor,
	chartLimits,
	chartMarkFocusClass,
	chartOrderedColor,
	chartToneColor,
	formatChartCount,
	formatChartShare,
	useChartProduct,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	ChartTooltip,
	type ChartTooltipRow,
} from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type FlowSankeyNode = {
	/** Unique across the chart; links name nodes by it */
	id: string;
	label: string;
	count: number;
	/** `focus` for the path the chart is about, `good` and `bad` for outcomes. Defaults to `context`. */
	tone?: ChartTone;
	/** Sets the label in mono, for tool names and other code-like labels */
	mono?: boolean;
};

export type FlowSankeyLink = {
	source: string;
	target: string;
	count: number;
	/** `focus` for a ribbon on the focus path. Defaults to `context`. */
	tone?: "focus" | "context";
};

export interface FlowSankeyProps {
	/** Names the chart for screen readers */
	label: string;
	/**
	 * Node columns, left to right; within a column, nodes stack top to bottom
	 * in the order given. Up to 4 columns (3 stages of flow) and 8 nodes.
	 */
	columns: FlowSankeyNode[][];
	/** Each link joins a node to one in the next column. Links to unknown nodes, or that skip a column, are left out. */
	links: FlowSankeyLink[];
	/** Opens the chat about a node's count */
	onAsk?: (nodeId: string) => void;
	className?: string;
}

const NODE_WIDTH = 6;
const NODE_GAP = 8;
/** Height of the node and ribbon band, between the top and bottom labels */
const PLOT_HEIGHT = 208;
/** Width before the chart is measured */
const FALLBACK_WIDTH = 562;
/** A side label needs a node at least this tall */
const SIDE_LABEL_MIN = 16;

/**
 * Applies `chartLimits.sankey`: the first 3 stages (4 columns), then the
 * smallest nodes of the fullest columns drop until 8 nodes remain.
 */
export function fitFlowColumns(
	columns: FlowSankeyNode[][]
): FlowSankeyNode[][] {
	const kept = columns
		.filter((column) => column.length > 0)
		.slice(0, chartLimits.sankey.stages + 1)
		.map((column) => [...column]);
	let total = kept.reduce((sum, column) => sum + column.length, 0);
	while (total > chartLimits.sankey.nodes) {
		let fullest = 0;
		kept.forEach((column, index) => {
			if (column.length >= kept[fullest].length) fullest = index;
		});
		const column = kept[fullest];
		let smallest = column.length - 1;
		column.forEach((node, index) => {
			if (node.count < column[smallest].count) smallest = index;
		});
		column.splice(smallest, 1);
		total -= 1;
	}
	return kept;
}

export type FlowLayoutNode = {
	node: FlowSankeyNode;
	column: number;
	/** Where its label sits: above the plot, below it, or beside the bar */
	place: "top" | "bottom" | "side";
	x: number;
	y: number;
	height: number;
};

export type FlowLayoutLink = {
	link: FlowSankeyLink;
	source: FlowLayoutNode;
	target: FlowLayoutNode;
	path: string;
};

export type FlowLayout = {
	columns: FlowLayoutNode[][];
	links: FlowLayoutLink[];
	/** Horizontal distance between neighboring columns */
	spacing: number;
};

/**
 * Places nodes and ribbons in a `width` × `PLOT_HEIGHT` band. One scale for
 * every column, set so the tallest column (counts plus gaps) fills the band.
 * Ribbon ends stack along each node's side ordered by the other end's
 * position, so ribbons between two columns do not cross needlessly. Where a
 * node's links add up to more than its count, its ribbon ends shrink to fit.
 */
export function layoutFlow(
	columns: FlowSankeyNode[][],
	links: FlowSankeyLink[],
	width: number
): FlowLayout {
	let scale = Number.POSITIVE_INFINITY;
	for (const column of columns) {
		const total = column.reduce(
			(sum, node) => sum + Math.max(0, node.count),
			0
		);
		const room = PLOT_HEIGHT - (column.length - 1) * NODE_GAP;
		if (total > 0) scale = Math.min(scale, Math.max(0, room) / total);
	}
	if (!Number.isFinite(scale)) scale = 0;

	const spacing =
		columns.length > 1 ? (width - NODE_WIDTH) / (columns.length - 1) : width;
	const byId = new Map<string, FlowLayoutNode>();
	const laidColumns = columns.map((column, columnIndex) => {
		let y = 0;
		return column.map((node, index) => {
			const height = Math.max(0, node.count) * scale;
			const laid: FlowLayoutNode = {
				node,
				column: columnIndex,
				place:
					index === 0 ? "top" : index === column.length - 1 ? "bottom" : "side",
				x: columns.length > 1 ? columnIndex * spacing : 0,
				y,
				height,
			};
			y += height + NODE_GAP;
			byId.set(node.id, laid);
			return laid;
		});
	});

	const pairs = links.flatMap((link) => {
		const source = byId.get(link.source);
		const target = byId.get(link.target);
		if (!source || !target || target.column !== source.column + 1) return [];
		return [{ link, source, target }];
	});

	// Each ribbon's thickness at either end, shrunk where a node is over-full
	const sourceEnds = new Map<(typeof pairs)[number], [number, number]>();
	const targetEnds = new Map<(typeof pairs)[number], [number, number]>();
	const stack = (
		node: FlowLayoutNode,
		ends: typeof sourceEnds,
		side: "source" | "target"
	) => {
		const other = side === "source" ? "target" : "source";
		const own = pairs
			.filter((pair) => pair[side] === node)
			.sort((a, b) => a[other].y - b[other].y);
		const sum = own.reduce(
			(total, pair) => total + Math.max(0, pair.link.count) * scale,
			0
		);
		const fit = sum > node.height && sum > 0 ? node.height / sum : 1;
		let y = node.y;
		for (const pair of own) {
			const thickness = Math.max(0, pair.link.count) * scale * fit;
			ends.set(pair, [y, y + thickness]);
			y += thickness;
		}
	};
	for (const node of byId.values()) {
		stack(node, sourceEnds, "source");
		stack(node, targetEnds, "target");
	}

	return {
		columns: laidColumns,
		spacing,
		links: pairs.map((pair) => {
			const [sy0, sy1] = sourceEnds.get(pair) ?? [0, 0];
			const [ty0, ty1] = targetEnds.get(pair) ?? [0, 0];
			const x0 = pair.source.x + NODE_WIDTH;
			const x1 = pair.target.x;
			const xm = (x0 + x1) / 2;
			return {
				...pair,
				path: `M${x0} ${sy0}C${xm} ${sy0} ${xm} ${ty0} ${x1} ${ty0}L${x1} ${ty1}C${xm} ${ty1} ${xm} ${sy1} ${x0} ${sy1}Z`,
			};
		}),
	};
}

/**
 * Where a population splits and goes, stage by stage: bars sized by count and
 * ribbons sized by the share that moves on. Holds 3 stages and 8 nodes; past
 * that it draws what fits, and the caller should switch to path bars
 * (`RankedBars` with `path`).
 */
export function FlowSankey({
	label,
	columns,
	links,
	onAsk,
	className,
}: FlowSankeyProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const [width, setWidth] = useState(FALLBACK_WIDTH);
	const [active, setActive] = useState<string | null>(null);
	const clipId = `flow-sankey-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;
		setWidth(element.clientWidth || FALLBACK_WIDTH);
		const observer = new ResizeObserver(([entry]) => {
			if (entry.contentRect.width > 0) setWidth(entry.contentRect.width);
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref]);

	const layout = layoutFlow(fitFlowColumns(columns), links, width);
	const lastColumn = layout.columns.length - 1;
	const nodeColor = (node: FlowSankeyNode) =>
		chartToneColor(node.tone ?? "context", product);
	const touches = (link: FlowLayoutLink, id: string) =>
		link.source.node.id === id || link.target.node.id === id;
	const linked = (id: string) =>
		active === null ||
		active === id ||
		layout.links.some((link) => touches(link, active) && touches(link, id));
	const dim =
		"transition-opacity duration-(--motion-feedback) motion-reduce:transition-none";

	const labelBox = (laid: FlowLayoutNode) => {
		const edge = Math.max(0, layout.spacing / 2);
		if (lastColumn === 0) return { left: 0, width: layout.spacing };
		if (laid.column === 0) return { left: 0, width: edge };
		if (laid.column === lastColumn) return { right: 0, width: edge };
		const middle = Math.max(0, layout.spacing - NODE_GAP);
		return { left: laid.x + NODE_WIDTH / 2 - middle / 2, width: middle };
	};

	const nodeText = (laid: FlowLayoutNode) => {
		const focus = laid.node.tone === "focus";
		return {
			className: cn(
				"min-w-0 truncate",
				laid.node.mono && "font-mono font-medium tracking-tight",
				!focus && "text-foreground"
			),
			style: focus ? { color: chartFocusTextColor(product) } : undefined,
		};
	};

	const count = (node: FlowSankeyNode) => (
		<ChartValue
			onAsk={onAsk ? () => onAsk(node.id) : undefined}
			askLabel={
				onAsk ? `${node.label} ${formatChartCount(node.count)}` : undefined
			}
		>
			{formatChartCount(node.count)}
		</ChartValue>
	);

	const tooltipRows = (laid: FlowLayoutNode): ChartTooltipRow[] =>
		[
			...layout.links
				.filter((link) => link.target === laid)
				.map((link) => ({
					label: link.source.node.label,
					value: formatChartShare(link.link.count, link.source.node.count),
					color: nodeColor(link.source.node),
				})),
			...layout.links
				.filter((link) => link.source === laid)
				.map((link) => ({
					label: link.target.node.label,
					value: formatChartCount(link.link.count),
					color: nodeColor(link.target.node),
				})),
		].slice(0, 4);

	const nodes = layout.columns.flat();

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="flow-sankey"
			className={cn("relative h-74 w-full text-label leading-4", className)}
		>
			<svg
				aria-hidden
				className="absolute inset-x-0 top-12 h-52 w-full overflow-visible"
				viewBox={`0 0 ${width} ${PLOT_HEIGHT}`}
				preserveAspectRatio="none"
			>
				<defs>
					<clipPath id={clipId}>
						<MotionArrivalMark
							kind="draw-x"
							live={live}
							render={<rect x={0} y={0} width={width} height={PLOT_HEIGHT} />}
						/>
					</clipPath>
				</defs>
				<g clipPath={`url(#${clipId})`}>
					{layout.links.map((link, index) =>
						link.link.count > 0 ? (
							<path
								key={index}
								d={link.path}
								className={cn(
									dim,
									link.link.tone !== "focus" && "fill-muted",
									active !== null && !touches(link, active) && "opacity-40"
								)}
								style={
									link.link.tone === "focus"
										? { fill: chartOrderedColor(0, 5, product) }
										: undefined
								}
							/>
						) : null
					)}
				</g>
			</svg>

			{nodes.map((laid) => (
				<MotionArrivalMark
					key={laid.node.id}
					kind="fade"
					live={live}
					delay={Math.min(laid.column, 12) * 30}
					render={<div />}
					className="absolute top-12 w-1.5"
					style={{
						left: laid.x,
						marginTop: laid.y,
						height: Math.max(2, laid.height),
					}}
				>
					<ChartTooltip title={laid.node.label} rows={tooltipRows(laid)}>
						<div
							tabIndex={0}
							data-chart-mark
							role="img"
							aria-label={`${laid.node.label}: ${formatChartCount(laid.node.count)}`}
							onPointerEnter={() => setActive(laid.node.id)}
							onPointerLeave={() => setActive(null)}
							onFocus={() => setActive(laid.node.id)}
							onBlur={() => setActive(null)}
							className={cn(
								"size-full rounded-xs",
								dim,
								chartMarkFocusClass,
								!linked(laid.node.id) && "opacity-40"
							)}
							style={{ backgroundColor: nodeColor(laid.node) }}
						/>
					</ChartTooltip>
				</MotionArrivalMark>
			))}

			{nodes.map((laid) => {
				const text = nodeText(laid);
				if (laid.place === "side") {
					if (laid.height < SIDE_LABEL_MIN) return null;
					const left = laid.column < lastColumn || lastColumn === 0;
					return (
						<div
							key={laid.node.id}
							className={cn(
								"absolute top-12 flex -translate-y-1/2 gap-1.5",
								!left && "justify-end"
							)}
							style={{
								marginTop: laid.y + laid.height / 2,
								// Up to the next column, or half the gap where the last column's labels face back
								width: Math.max(
									0,
									laid.column >= lastColumn - 1
										? layout.spacing / 2 - NODE_GAP * 2
										: layout.spacing - NODE_WIDTH - NODE_GAP * 2
								),
								...(left
									? { left: laid.x + NODE_WIDTH + NODE_GAP }
									: { right: width - laid.x + NODE_GAP }),
							}}
						>
							<ChartLabel className={text.className} style={text.style}>
								{laid.node.label}
							</ChartLabel>
							<span
								className={cn("shrink-0", text.className)}
								style={text.style}
							>
								{count(laid.node)}
							</span>
						</div>
					);
				}
				const box = labelBox(laid);
				return (
					<div
						key={laid.node.id}
						className={cn(
							"absolute flex flex-col",
							laid.place === "top" ? "top-0" : "top-66",
							laid.column === 0
								? "items-start text-left"
								: laid.column === lastColumn
									? "items-end text-right"
									: "items-center text-center"
						)}
						style={box}
					>
						<ChartLabel
							className={cn("max-w-full", text.className)}
							style={text.style}
						>
							{laid.node.label}
						</ChartLabel>
						<span
							className={cn("max-w-full", text.className)}
							style={text.style}
						>
							{count(laid.node)}
						</span>
					</div>
				);
			})}

			<ul className="sr-only">
				{layout.links.map((link, index) => (
					<li key={index}>
						{`${link.source.node.label} to ${link.target.node.label}: ${formatChartCount(link.link.count)}`}
					</li>
				))}
			</ul>
		</figure>
	);
}
