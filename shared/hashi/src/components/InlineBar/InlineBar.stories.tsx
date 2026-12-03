import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { InlineBar } from "./InlineBar";

const meta = {
	title: "Components/Charts/InlineBar",
	component: InlineBar,
	decorators: [
		(Story) => (
			<div className="w-[562px] bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Failure rate",
		value: 0.06,
		max: 0.07,
		color: "var(--chart-fail-1)",
	},
} satisfies Meta<typeof InlineBar>;

export default meta;
type Story = StoryObj<typeof meta>;

const th =
	"h-8 border-b border-border text-left text-label font-normal text-muted-foreground";
const td =
	"h-10 border-b border-accent font-mono text-body text-foreground last:border-b-0";

const tools = [
	{
		tool: "search",
		calls: "1,840",
		failures: "112",
		rate: 0.06,
		color: "var(--chart-fail-1)",
	},
	{
		tool: "fetch_page",
		calls: "1,310",
		failures: "40",
		rate: 0.03,
		color: "var(--chart-fail-2)",
	},
	{
		tool: "run_sql",
		calls: "420",
		failures: "9",
		rate: 0.02,
		color: "var(--chart-fail-3)",
	},
];

/** In a plain table, the bar fills its cell */
export const Default: Story = {
	render: () => (
		<table className="w-full table-fixed border-collapse">
			<thead>
				<tr>
					<th className={`${th} w-45`}>Tool</th>
					<th className={`${th} w-27.5`}>Calls</th>
					<th className={`${th} w-27.5`}>Failures</th>
					<th className={th}>Failure rate</th>
				</tr>
			</thead>
			<tbody>
				{tools.map((row) => (
					<tr key={row.tool}>
						<td className={td}>{row.tool}</td>
						<td className={td}>{row.calls}</td>
						<td className={td}>{row.failures}</td>
						<td className={td}>
							<InlineBar
								label={`${row.tool} failure rate`}
								value={row.rate}
								max={0.07}
								color={row.color}
								tooltip={{
									title: row.tool,
									rows: [
										{
											label: "Failure rate",
											value: `${Math.round(row.rate * 100)}%`,
											color: row.color,
										},
									],
								}}
							/>
						</td>
					</tr>
				))}
			</tbody>
		</table>
	),
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("img", { name: "search failure rate" })
		).toBeVisible();
	},
};

export const Tone: Story = {
	args: { color: undefined, tone: "bad", value: 0.04 },
};

export const Zero: Story = { args: { value: 0 } };
