import type { ComponentType } from "react";
import {
	composeStories,
	type Meta,
	type StoryObj,
} from "@storybook/react-vite";

import * as ChangeRows from "../components/ChangeRows/ChangeRows.stories";
import * as CountChips from "../components/CountChips/CountChips.stories";
import * as DonutChart from "../components/DonutChart/DonutChart.stories";
import * as DotPlot from "../components/DotPlot/DotPlot.stories";
import * as DotStrip from "../components/DotStrip/DotStrip.stories";
import * as EvidenceRows from "../components/EvidenceRows/EvidenceRows.stories";
import * as FailureMatrix from "../components/FailureMatrix/FailureMatrix.stories";
import * as FlowSankey from "../components/FlowSankey/FlowSankey.stories";
import * as Histogram from "../components/Histogram/Histogram.stories";
import * as InlineBar from "../components/InlineBar/InlineBar.stories";
import * as LineChart from "../components/LineChart/LineChart.stories";
import * as RankedBars from "../components/RankedBars/RankedBars.stories";
import * as RateRange from "../components/RateRange/RateRange.stories";
import * as ShareBar from "../components/ShareBar/ShareBar.stories";
import * as Slopegraph from "../components/Slopegraph/Slopegraph.stories";
import * as SmallMultiples from "../components/SmallMultiples/SmallMultiples.stories";
import * as Sparkline from "../components/Sparkline/Sparkline.stories";
import * as SplitBar from "../components/SplitBar/SplitBar.stories";
import * as StackedColumns from "../components/StackedColumns/StackedColumns.stories";
import * as StepCompare from "../components/StepCompare/StepCompare.stories";
import * as StepStory from "../components/StepStory/StepStory.stories";
import * as StepStrip from "../components/StepStrip/StepStrip.stories";
import * as ToolCycle from "../components/ToolCycle/ToolCycle.stories";

const meta = {
	title: "Foundations/Charts",
	parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Stories = Record<string, ComponentType>;
// oxlint-disable-next-line typescript/no-explicit-any -- story modules differ in args
const compose = (module: any) => composeStories(module) as Stories;

/** `[component, [story, …]]`, in the order of the Paper boards */
const families: [string, [string, Stories, string[]][]][] = [
	[
		"Single number",
		[
			["ShareBar", compose(ShareBar), ["Default"]],
			["RateRange", compose(RateRange), ["Default"]],
			["CountChips", compose(CountChips), ["Default"]],
		],
	],
	[
		"Compare",
		[
			[
				"RankedBars",
				compose(RankedBars),
				["Default", "FocusWithinTotal", "Baseline", "Paths"],
			],
			["DotPlot", compose(DotPlot), ["Default"]],
			["InlineBar", compose(InlineBar), ["Default"]],
		],
	],
	[
		"Part of a whole",
		[
			["SplitBar", compose(SplitBar), ["Default", "Coverage", "Pair"]],
			["DonutChart", compose(DonutChart), ["Default"]],
		],
	],
	[
		"Distribution",
		[
			["Histogram", compose(Histogram), ["Default", "Columns", "Micro"]],
			["DotStrip", compose(DotStrip), ["Default"]],
		],
	],
	[
		"Change over time",
		[
			["LineChart", compose(LineChart), ["Default", "Highlighted"]],
			["Histogram", compose(Histogram), ["OrderedByVersion"]],
			["StackedColumns", compose(StackedColumns), ["Default"]],
			["RankedBars", compose(RankedBars), ["TwoPeriods"]],
			["Slopegraph", compose(Slopegraph), ["Default"]],
			["DotPlot", compose(DotPlot), ["Dumbbell"]],
			["Sparkline", compose(Sparkline), ["Default"]],
			["ChangeRows", compose(ChangeRows), ["Default"]],
		],
	],
	[
		"Steps and flow",
		[
			["StepStrip", compose(StepStrip), ["Default"]],
			["FailureMatrix", compose(FailureMatrix), ["Default"]],
			["FlowSankey", compose(FlowSankey), ["Default"]],
			["SmallMultiples", compose(SmallMultiples), ["Default"]],
			["StepStory", compose(StepStory), ["Default"]],
			["ToolCycle", compose(ToolCycle), ["Default"]],
			["StepCompare", compose(StepCompare), ["Default"]],
		],
	],
	["Evidence", [["EvidenceRows", compose(EvidenceRows), ["Default"]]]],
];

export const Catalog: Story = {
	render: () => (
		<div className="flex flex-col gap-10">
			{families.map(([family, charts]) => (
				<section key={family} className="flex flex-col gap-4">
					<h2 className="text-h20 font-medium text-foreground">{family}</h2>
					<div className="flex flex-wrap items-start gap-6">
						{charts.flatMap(([name, stories, keys]) =>
							keys.map((key) => {
								const Chart = stories[key];
								return (
									<div key={`${name}-${key}`} className="flex flex-col gap-2">
										<span className="font-mono text-label text-muted-foreground">
											{name}
										</span>
										{Chart ? <Chart /> : null}
									</div>
								);
							})
						)}
					</div>
				</section>
			))}
		</div>
	),
};
