"use client";

import { TriangleAlert } from "lucide-react";
import { type ReactNode, useId } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export interface ProductIllustrationProps {
	product: "kitaru" | "zenml";
	/** Its card is the picked one: the picture comes forward and plays its part. */
	selected?: boolean;
	className?: string;
}

type PictureProps = { selected: boolean; className?: string };

const settle =
	"duration-300 ease-out motion-reduce:transition-none motion-reduce:duration-0";

/**
 * The product cards' pictures, drawn with theme tokens so they follow light and dark. Each is a
 * 420 by 296 drawing that scales with its card; the numbers below are positions in that drawing.
 */
function Illustration({
	selected,
	className,
	children,
}: PictureProps & { children: ReactNode }) {
	return (
		<svg
			viewBox="0 0 420 296"
			aria-hidden
			focusable="false"
			data-slot="product-illustration"
			className={cn(
				"h-auto w-full max-w-105 transition-opacity",
				settle,
				selected ? "opacity-100" : "opacity-60",
				className
			)}
		>
			{children}
		</svg>
	);
}

function CheckMark({ x, y }: { x: number; y: number }) {
	return (
		<g transform={`translate(${x} ${y})`}>
			<circle r={7} className="fill-success" />
			<path
				d="M-3 0.2 -1 2.2 3 -1.8"
				fill="none"
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
				className="stroke-success-foreground"
			/>
		</g>
	);
}

/** A line standing in for text, vertically centered on `y`. */
function Bar({ x, y, width }: { x: number; y: number; width: number }) {
	return (
		<rect
			x={x}
			y={y - 3}
			width={width}
			height={6}
			rx={3}
			className="fill-muted"
		/>
	);
}

const traceRows = [
	{ y: 158, name: 96, value: 60 },
	{ y: 190, name: 96, value: 44 },
	{ y: 222, name: 96, value: 30 },
	{ y: 254, name: 96, value: 16 },
	{ y: 286, name: 40, value: 8 },
];

/** An agent's trace with a loop flagged, and the replay that fixed it. */
function KitaruPicture({ selected, className }: PictureProps) {
	return (
		<Illustration selected={selected} className={className}>
			<g className="drop-shadow-md">
				<rect
					x={128}
					y={24}
					width={320}
					height={300}
					rx={12}
					className="fill-card stroke-border"
				/>
			</g>
			<circle cx={147.5} cy={42.5} r={4.5} className="fill-destructive" />
			<circle cx={162.5} cy={42.5} r={4.5} className="fill-warning" />
			<circle cx={177.5} cy={42.5} r={4.5} className="fill-success" />
			<path d="M128 61.5H420" className="stroke-border" />
			<text
				x={146}
				y={92}
				fontSize={13}
				className="fill-foreground font-semibold"
			>
				support-agent
			</text>

			<rect
				x={138}
				y={110}
				width={300}
				height={32}
				rx={5}
				className="fill-warning-muted"
			/>
			<TriangleAlert
				x={146.5}
				y={119.5}
				width={13}
				height={13}
				className="text-warning-text"
			/>
			<text
				x={168}
				y={130}
				fontSize={11}
				className="fill-warning-text font-mono"
			>
				search_orders loop
			</text>
			<rect
				x={304}
				y={123}
				width={96}
				height={6}
				rx={3}
				className="fill-warning-bar"
			/>

			{traceRows.map((row) => (
				<g key={row.y}>
					<path d={`M128 ${row.y - 16.5}H420`} className="stroke-border" />
					<circle cx={153} cy={row.y} r={7} className="fill-muted" />
					<Bar x={168} y={row.y} width={row.name} />
					<Bar x={304} y={row.y} width={row.value} />
				</g>
			))}

			{/* The replay rises over the trace it reruns. */}
			<g
				className={cn(
					"transition-transform",
					settle,
					selected ? "translate-y-0" : "translate-y-2"
				)}
			>
				<g className="drop-shadow-lg">
					<rect
						x={24}
						y={161}
						width={208}
						height={111}
						rx={12}
						className="fill-card stroke-border"
					/>
				</g>
				<text
					x={40}
					y={188}
					fontSize={12}
					className="fill-foreground font-semibold"
				>
					Replay
				</text>
				<path d="M40 203.5H216" className="stroke-border" />
				<text x={40} y={224} fontSize={11} className="fill-foreground">
					Before
				</text>
				<TriangleAlert
					x={202.5}
					y={213.5}
					width={13}
					height={13}
					className="text-warning-text"
				/>
				<text x={40} y={252} fontSize={11} className="fill-foreground">
					After
				</text>
				<CheckMark x={209} y={248} />
			</g>
		</Illustration>
	);
}

function StepNode({
	x,
	y,
	label,
	selected = false,
	placeholder,
}: {
	x: number;
	y: number;
	label?: string;
	selected?: boolean;
	/** The width of the line a step without a name shows instead. */
	placeholder?: number;
}) {
	return (
		<g className="drop-shadow-xs">
			<rect
				x={x}
				y={y}
				width={170}
				height={32}
				rx={8}
				className={cn(
					"transition-colors",
					settle,
					selected
						? "fill-primary-wash stroke-primary-border"
						: "fill-card stroke-border"
				)}
			/>
			{label ? (
				<>
					<CheckMark x={x + 18} y={y + 16} />
					<text
						x={x + 33}
						y={y + 20}
						fontSize={11}
						className="fill-foreground font-mono"
					>
						{label}
					</text>
				</>
			) : (
				<>
					<circle cx={x + 18} cy={y + 16} r={7} className="fill-muted" />
					<Bar x={x + 33} y={y + 16} width={placeholder ?? 0} />
				</>
			)}
		</g>
	);
}

/** A training pipeline's steps on the canvas, some done and some still to run. */
function ZenmlPicture({ selected, className }: PictureProps) {
	const dots = useId();

	return (
		<Illustration selected={selected} className={className}>
			<defs>
				<pattern
					id={dots}
					x={0}
					y={0}
					width={17}
					height={17}
					patternUnits="userSpaceOnUse"
				>
					<circle cx={8.5} cy={8.5} r={0.75} className="fill-connector" />
				</pattern>
			</defs>
			<rect width={420} height={296} fill={`url(#${dots})`} />
			<text
				x={24}
				y={39}
				fontSize={13}
				className="fill-foreground font-semibold"
			>
				training_pipeline
			</text>

			<g fill="none" className="stroke-connector">
				<path d="M109 88V114" />
				<path d="M109 88C109 104 311 98 311 114" />
				<path d="M109 146V172" />
				<path d="M311 146V172" />
				<path d="M109 204C109 222 210 214 210 230" />
				<path d="M311 204C311 222 210 214 210 230" />
			</g>

			<StepNode x={24} y={56} label="load_data" />
			<StepNode x={24} y={114} label="train_model" selected={selected} />
			<StepNode x={24} y={172} label="evaluate_model" />
			<StepNode x={226} y={114} placeholder={84} />
			<StepNode x={226} y={172} placeholder={64} />
			<StepNode x={125} y={230} placeholder={76} />
		</Illustration>
	);
}

/** The picture on a product's card in onboarding: Kitaru's flagged trace and its replay, or ZenML's pipeline. */
export function ProductIllustration({
	product,
	selected = true,
	className,
}: ProductIllustrationProps) {
	const Picture = product === "kitaru" ? KitaruPicture : ZenmlPicture;
	return <Picture selected={selected} className={className} />;
}
