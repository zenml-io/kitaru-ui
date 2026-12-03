import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	ChartLegend,
	ChartLegendContent,
} from "./chart";

const meta = {
	title: "Primitives/Chart",
	component: ChartContainer,
	args: {
		children: <></>,
		config: { visits: { label: "Visits", color: "var(--chart-1)" } },
	},
	render: (args) => (
		<ChartContainer {...args} className="h-64 w-full max-w-xl">
			<BarChart
				accessibilityLayer
				data={[
					{ day: "Monday", visits: 24 },
					{ day: "Tuesday", visits: 38 },
					{ day: "Wednesday", visits: 31 },
				]}
			>
				<CartesianGrid vertical={false} />
				<XAxis dataKey="day" />
				<ChartTooltip content={<ChartTooltipContent />} />
				<ChartLegend content={<ChartLegendContent />} />
				<Bar
					dataKey="visits"
					fill="var(--color-visits)"
					radius={4}
					isAnimationActive={false}
				/>
			</BarChart>
		</ChartContainer>
	),
} satisfies Meta<typeof ChartContainer>;
export default meta;
export const Default: StoryObj<typeof meta> = {};

export const Open: StoryObj<typeof meta> = {
	parameters: { docs: { story: { inline: false, iframeHeight: 360 } } },
	render: (args) => (
		<ChartContainer {...args} className="h-80 w-full">
			<div className="flex flex-wrap items-start gap-6 p-4">
				{(["dot", "line", "dashed"] as const).map((indicator) => (
					<div key={indicator} className="space-y-2">
						<p className="text-sm text-muted-foreground">{indicator}</p>
						<ChartTooltipContent
							active
							indicator={indicator}
							label="Monday"
							payload={[
								{
									graphicalItemId: "visits",
									dataKey: "visits",
									value: 24,
									color: "var(--chart-1)",
								},
							]}
						/>
					</div>
				))}
				<div className="space-y-2">
					<p className="text-sm text-muted-foreground">
						Without label or indicator
					</p>
					<ChartTooltipContent
						active
						hideLabel
						hideIndicator
						payload={[
							{ graphicalItemId: "visits", dataKey: "visits", value: 24 },
						]}
					/>
				</div>
				<ChartLegendContent
					payload={[
						{ dataKey: "visits", value: "Visits", color: "var(--chart-1)" },
					]}
				/>
				<ChartLegendContent
					hideIcon
					payload={[
						{ dataKey: "visits", value: "Visits", color: "var(--chart-1)" },
					]}
				/>
			</div>
		</ChartContainer>
	),
};
