import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";
import { PortalProvider } from "@zenml/hashi/primitives/portal-provider";
import { DisplayPopover } from "./DisplayPopover";
import type { DisplayColumn, DisplayDensity } from "./DisplayPopover";

const GROUP_OPTIONS = [
	{ value: "none", label: "None" },
	{ value: "status", label: "Status" },
	{ value: "pipeline", label: "Pipeline" },
	{ value: "stack", label: "Stack" },
];

const SHOWN = [
	"Status",
	"Pipeline",
	"Model",
	"Stack",
	"Trigger",
	"Created",
	"Author",
];
const HIDDEN = ["Duration", "Run ID", "Snapshot"];

const RUN_COLUMNS: DisplayColumn[] = [
	{ id: "run", label: "Run", visible: true, locked: true },
	...SHOWN.map((label) => ({ id: label.toLowerCase(), label, visible: true })),
	...HIDDEN.map((label) => ({
		id: label.toLowerCase().replace(" ", "-"),
		label,
		visible: false,
	})),
];

const meta = {
	title: "Components/DisplayPopover",
	component: DisplayPopover,
	args: {
		trigger: <Button variant="outline">Display</Button>,
		groupOptions: GROUP_OPTIONS,
		groupBy: "status",
		density: "default",
		columns: RUN_COLUMNS,
		onGroupByChange: fn(),
		onDensityChange: fn(),
		onColumnToggle: fn(),
		onReset: fn(),
		onSaveView: fn(),
	},
	// Holds the display state the way an app does, so every control responds.
	render: function Render(args) {
		const [groupBy, setGroupBy] = useState(args.groupBy);
		const [density, setDensity] = useState<DisplayDensity>(args.density);
		const [columns, setColumns] = useState(args.columns);
		return (
			<DisplayPopover
				{...args}
				groupBy={groupBy}
				onGroupByChange={(value) => {
					setGroupBy(value);
					args.onGroupByChange(value);
				}}
				density={density}
				onDensityChange={(value) => {
					setDensity(value);
					args.onDensityChange(value);
				}}
				columns={columns}
				onColumnToggle={(id, visible) => {
					setColumns((current) =>
						current.map((column) =>
							column.id === id ? { ...column, visible } : column
						)
					);
					args.onColumnToggle(id, visible);
				}}
				onReset={() => {
					setGroupBy(args.groupBy);
					setDensity(args.density);
					setColumns(args.columns);
					args.onReset();
				}}
			/>
		);
	},
} satisfies Meta<typeof DisplayPopover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Display" }));
		await userEvent.click(
			await screen.findByRole("radio", { name: "Compact" })
		);
		await expect(args.onDensityChange).toHaveBeenCalledWith("compact");
		await userEvent.click(
			screen.getByRole("switch", { name: "Show Duration" })
		);
		await expect(args.onColumnToggle).toHaveBeenCalledWith("duration", true);
		await expect(
			screen.getByRole("switch", { name: "Show Duration" })
		).toBeChecked();
		await userEvent.click(screen.getByRole("button", { name: "Reset" }));
		await expect(args.onReset).toHaveBeenCalledOnce();
		await expect(
			screen.getByRole("switch", { name: "Show Duration" })
		).not.toBeChecked();
	},
};

export const Ungrouped: Story = {
	args: { groupBy: "none", density: "compact" },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Display" }));
		await expect(
			await screen.findByRole("combobox", { name: "Group by" })
		).toHaveTextContent("None");
		await expect(screen.getByRole("radio", { name: "Compact" })).toBeChecked();
	},
};

export const SaveView: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Display" }));
		await userEvent.click(
			await screen.findByRole("button", { name: "Save view" })
		);
		await expect(args.onSaveView).toHaveBeenCalledOnce();
		await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
	},
};

/** The runs list's display options, open. */
export const KaizenRuns: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 620 } } },
	args: { defaultOpen: true, align: "start" },
	decorators: [
		(Story) => {
			const scope = useRef<HTMLDivElement>(null);
			return (
				<div
					ref={scope}
					data-crop="display"
					className="relative flex min-h-[600px] w-[340px] flex-col items-start"
				>
					<PortalProvider container={scope}>
						<Story />
					</PortalProvider>
				</div>
			);
		},
	],
	play: async ({ canvas }) => {
		await expect(await canvas.findAllByRole("switch")).toHaveLength(10);
		const [on] = await canvas.findAllByRole("switch");
		const thumb = on!.querySelector("[data-slot=switch-thumb]")!;
		// The popover scales in, so measure once it has settled.
		await waitFor(() => {
			const track = on!.getBoundingClientRect();
			const knob = thumb.getBoundingClientRect();
			expect([track.width, track.height, knob.width]).toEqual([28, 16, 12]);
			// A checked thumb sits 2px inside the right edge, as it does on the left at rest.
			expect(Math.round(track.right - knob.right)).toBe(2);
		});
	},
};
