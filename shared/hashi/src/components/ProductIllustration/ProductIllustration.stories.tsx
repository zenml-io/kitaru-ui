import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { ProductIllustration } from "./ProductIllustration";

const meta = {
	title: "Components/ProductIllustration",
	component: ProductIllustration,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=1682-166",
		},
		layout: "centered",
	},
	decorators: [
		(Story) => (
			<div className="w-105 bg-muted">
				<Story />
			</div>
		),
	],
	args: { product: "kitaru", selected: true },
} satisfies Meta<typeof ProductIllustration>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Zenml: Story = { args: { product: "zenml" } };

export const Unselected: Story = { args: { selected: false } };

/** Two cards as onboarding lays them out: picking one brings its picture forward. */
export const Pick: Story = {
	decorators: [],
	render: function PickStory() {
		const [picked, setPicked] = useState<"kitaru" | "zenml">("kitaru");
		return (
			<div className="grid w-220 grid-cols-2 gap-4">
				{(["kitaru", "zenml"] as const).map((product) => (
					<button
						key={product}
						type="button"
						aria-pressed={picked === product}
						aria-label={product === "kitaru" ? "Kitaru" : "ZenML"}
						onClick={() => setPicked(product)}
						className={
							product === "kitaru"
								? "overflow-clip rounded-lg border border-input bg-muted"
								: "overflow-clip rounded-lg border border-input bg-background"
						}
					>
						<ProductIllustration
							product={product}
							selected={picked === product}
						/>
					</button>
				))}
			</div>
		);
	},
};
