# Charts

Rules for every chart in Hashi. The components enforce the limits; the caller picks the chart.
Design source: Paper, "11 · Visualizations" (boards S1 to S7, R1 to R3).

## Choosing a chart

| Question                         | Use                                              | Component                                      | Not                            |
| -------------------------------- | ------------------------------------------------ | ---------------------------------------------- | ------------------------------ |
| How much? (one number)           | Big number, or x of y with a share bar           | `StatStrip`, `ShareBar`                        | A chart with one bar           |
| How sure? (a sampled rate)       | Rate with range                                  | `RateRange`                                    | A bare %                       |
| Share of one total, 2 parts      | x of y bar                                       | `ShareBar`                                     | Donut                          |
| Share of one total, 3 to 4 parts | Donut or split bar                               | `DonutChart`, `SplitBar`                       | Pie                            |
| Share of one total, 5+ parts     | Ranked bars                                      | `RankedBars`                                   | Donut, split bar               |
| Which is biggest?                | Ranked bars, sorted                              | `RankedBars`                                   | Columns, donut                 |
| Two groups across categories     | Dot plot (paired bars if 3 categories or fewer)  | `DotPlot`                                      | Grouped bars past 3 categories |
| How values spread                | Binned bars (ordered ramp); dot strip if n ≤ 100 | `Histogram`, `DotStrip`                        | Line                           |
| Two points in time, one item     | Two periods side by side                         | `RankedBars` (`sort={false}`)                  | Line with 2 points             |
| Two points in time, many items   | Slopegraph                                       | `Slopegraph`                                   | Grouped bars                   |
| Before and after a fix           | Dumbbell                                         | `DotPlot` (`variant="dumbbell"`)               | Two separate charts            |
| 3+ points in time                | Line; columns for versions                       | `LineChart`, `Histogram` (`palette="ordered"`) | Area, stacked area             |
| Trend beside a number in a list  | Sparkline                                        | `Sparkline`                                    | A full chart in a row          |
| Where in a run it went wrong     | Step strip; failure matrix across causes         | `StepStrip`, `FailureMatrix`                   | Timeline                       |
| Which path sessions took         | Path bars; Sankey only for 3 stages or fewer     | `RankedBars` (`path`), `FlowSankey`            | Sankey for everything          |
| Which sessions prove it          | Evidence rows                                    | `EvidenceRows`                                 | Any chart                      |
| Exact values across columns      | Table with inline bars                           | `DataTable` + `InlineBar`                      | Several charts                 |

Also: `CountChips` (counts with icons), `StackedColumns`, `ChangeRows` (status across imports), `SmallMultiples`,
`StepStory`, `ToolCycle`, `StepCompare`, `TimelineWaterfall`.

## Limits

The numbers live in `chartLimits` (`src/lib/chart.ts`). Past a limit, switch charts.

| Chart                | Limit                             | Past it                                                    |
| -------------------- | --------------------------------- | ---------------------------------------------------------- |
| Ranked bars          | 8 rows                            | Fold the rest into "Other", last                           |
| Columns              | 12                                | Line                                                       |
| Donut                | 2 to 4 parts, total in the center | Split bar or ranked bars                                   |
| Split bar            | 4 segments, each at least 2%      | Fold small segments into "Other"; a pair folds only past 4 |
| Stacked columns      | 3 segments                        | Small multiples                                            |
| Line                 | 5 series                          | Highlighted line                                           |
| Dot plot, slopegraph | 8 items                           | Top 8 by change                                            |
| Failure matrix       | 6 × 6                             | Fold rare steps                                            |
| Sankey               | 3 stages, 8 nodes                 | Path bars                                                  |
| Small multiples      | 6 panels, one shared scale        | Top 6                                                      |
| Dot strip            | 100 dots                          | Binned bars                                                |

## Reading basics

- One message per chart. Context marks are stone; only the focus is colored.
- One number per mark at rest. The rest goes in the tooltip.
- Label data directly. A legend only when direct labels do not fit.
- Sort bars largest first, "Other" last. Bins, time and steps keep their order.
- Bars start at zero.
- Small numbers stay counts ("3 of 7"). Percentages are whole numbers.
- Zero and empty values still render.
- Labels stay horizontal.
- Names in mono (tools, steps, ids, bins) are `font-mono font-medium tracking-tight`.
- No dual axes, 3D or gradients.
- A number that opens the chat gets the dotted underline (`ChartValue` with `onAsk`).

## Charts together

When two or more charts sit one after another (a finding, a chat answer, a panel), give them structure:

- Each chart gets a short title that says what it measures ("Skipped the policy check"). Title, chart and key are one
  block.
- Blocks are separated by one even gap, larger than the gap inside a block.
- Titles are one level below the heading they sit under, and all the same level.
- One chart alone under a claim can go untitled.
- A title is not a caption. Still no "how to read this" notes.

## Color

Existing chart tokens only, picked by layer through `src/lib/chart.ts`. Never a hex.

| Layer      | Tokens                                                      | For                                |
| ---------- | ----------------------------------------------------------- | ---------------------------------- |
| Categories | `chart-1` to `chart-8`                                      | Unordered series                   |
| Meaning    | `chart-good`, `chart-warning`, `chart-neutral`, `chart-bad` | Outcomes                           |
| Failures   | `chart-fail-1` to `chart-fail-4`                            | Failure causes, largest darkest    |
| Focus      | `chart-focus-kitaru`, `chart-focus-zenml`, `chart-context`  | One highlighted mark among context |
| Ordered    | `chart-seq-kitaru-1…5`, `chart-seq-zenml-1…5`               | Bins and ordered steps             |

Focus and ordered colors follow the product: wrap a subtree in `ChartProductContext` to switch.

## Tooltips

- `ChartTooltip`: the light card on a mark. Title, then one row per number (swatch, label, mono value).
- `Tooltip` (dark): a single phrase.
- Every interactive mark takes hover and keyboard focus. The data stays readable without either.

## Motion

Existing tokens only (`MOTION.md`). Charts arrive once, when scrolled into view (`useChartArrival`).

| Mark                      | Arrival                                      |
| ------------------------- | -------------------------------------------- |
| Horizontal bars, segments | `draw-x`                                     |
| Columns, bins             | `grow`                                       |
| Dots, markers, ticks      | `pop`                                        |
| Slices, cells, chips      | `fade`                                       |
| Lines                     | Clip reveal left to right, labels fade after |

Rows stagger 30ms, capped at 12. On hover or focus the other marks dim. Reduced motion renders the final state.
