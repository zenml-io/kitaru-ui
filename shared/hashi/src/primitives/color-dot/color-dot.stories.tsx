import type { Meta, StoryObj } from "@storybook/react-vite";

import { ColorDot } from "./color-dot";

const meta: Meta<typeof ColorDot> = {
	title: "Primitives/ColorDot",
	component: ColorDot,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=76-11",
		},
	},
	args: {
		shape: "square",
		size: "sm",
		className: "bg-primary",
	},
	argTypes: {
		shape: {
			control: "select",
			options: ["round", "square"],
		},
		size: {
			control: "select",
			options: ["xs", "sm", "md"],
		},
	},
};

export default meta;
type Story = StoryObj<typeof ColorDot>;

export const Default: Story = {};

export const Shapes: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-8">
			<div className="flex flex-col items-start gap-2">
				<span className="text-xs text-muted-foreground">Round</span>
				<ColorDot shape="round" size="md" className="bg-primary" />
			</div>
			<div className="flex flex-col items-start gap-2">
				<span className="text-xs text-muted-foreground">Square</span>
				<ColorDot shape="square" size="md" className="bg-primary" />
			</div>
		</div>
	),
};

export const Sizes: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-8">
			<div className="flex flex-col items-start gap-2">
				<span className="text-xs text-muted-foreground">xs</span>
				<ColorDot shape="round" size="xs" className="bg-primary" />
			</div>
			<div className="flex flex-col items-start gap-2">
				<span className="text-xs text-muted-foreground">sm</span>
				<ColorDot shape="round" size="sm" className="bg-primary" />
			</div>
			<div className="flex flex-col items-start gap-2">
				<span className="text-xs text-muted-foreground">md</span>
				<ColorDot shape="round" size="md" className="bg-primary" />
			</div>
		</div>
	),
};

export const Colors: Story = {
	render: () => (
		<div className="space-y-6">
			<div>
				<h4 className="mb-3 text-xs font-semibold text-muted-foreground uppercase">
					Round
				</h4>
				<div className="flex flex-wrap items-center gap-6">
					<div className="flex items-center gap-2">
						<ColorDot shape="round" size="md" className="bg-primary" />
						<span className="text-xs text-muted-foreground">primary</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="round" size="md" className="bg-warning" />
						<span className="text-xs text-muted-foreground">warning</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="round" size="md" className="bg-success" />
						<span className="text-xs text-muted-foreground">success</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="round" size="md" className="bg-destructive" />
						<span className="text-xs text-muted-foreground">destructive</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="round" size="md" className="bg-info" />
						<span className="text-xs text-muted-foreground">info</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="round" size="md" className="bg-muted-foreground" />
						<span className="text-xs text-muted-foreground">muted</span>
					</div>
				</div>
			</div>
			<div>
				<h4 className="mb-3 text-xs font-semibold text-muted-foreground uppercase">
					Square
				</h4>
				<div className="flex flex-wrap items-center gap-6">
					<div className="flex items-center gap-2">
						<ColorDot shape="square" size="md" className="bg-primary" />
						<span className="text-xs text-muted-foreground">primary</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="square" size="md" className="bg-warning" />
						<span className="text-xs text-muted-foreground">warning</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="square" size="md" className="bg-success" />
						<span className="text-xs text-muted-foreground">success</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="square" size="md" className="bg-destructive" />
						<span className="text-xs text-muted-foreground">destructive</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot shape="square" size="md" className="bg-info" />
						<span className="text-xs text-muted-foreground">info</span>
					</div>
					<div className="flex items-center gap-2">
						<ColorDot
							shape="square"
							size="md"
							className="bg-muted-foreground"
						/>
						<span className="text-xs text-muted-foreground">muted</span>
					</div>
				</div>
			</div>
		</div>
	),
};

export const WithLabel: Story = {
	render: () => (
		<div className="flex items-center gap-2">
			<ColorDot shape="square" size="sm" className="bg-primary" />
			<span className="text-sm text-foreground">Production traces</span>
		</div>
	),
};
