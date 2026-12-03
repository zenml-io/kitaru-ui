import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { HighlightedCode } from "./HighlightedCode";

const SNIPPET = `from zenml.client import Client

step = Client().get_run_step("e88f79ad-9033-44f3-b8d3-1924f04d8411")
config = step.config`;

const METADATA = JSON.stringify(
	{
		evaluator_id: "0d7b13bb-7bd4-4c4b-87cf-22b766580c60",
		threshold: 0.8,
		strict: true,
		tags: ["churn", "nightly"],
	},
	null,
	2
);

const meta = {
	title: "Components/HighlightedCode",
	component: HighlightedCode,
	decorators: [
		(Story) => (
			<div className="w-[420px] bg-card p-4">
				<Story />
			</div>
		),
	],
	args: { code: SNIPPET, language: "python" },
	argTypes: {
		variant: { control: "select", options: ["bare", "snippet"] },
		language: {
			control: "select",
			options: ["python", "json", "yaml", "bash", "sql", "dockerfile"],
		},
	},
} satisfies Meta<typeof HighlightedCode>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const block = canvasElement.querySelector('[data-slot="highlighted-code"]');
		await expect(block?.textContent).toContain("get_run_step");
		// The highlighter loads lazily, then colours tokens with the --code-* vars
		await waitFor(() =>
			expect(block?.querySelector('[style*="--code-"]')).not.toBeNull()
		);
	},
};

/** A panel's "Get config in Python": cream box, wrapped, corner copy. */
export const Snippet: Story = {
	args: { variant: "snippet", wrap: true, copyLabel: "Copy snippet" },
};

export const Json: Story = {
	args: {
		variant: "snippet",
		code: METADATA,
		language: "json",
		copyLabel: "Copy metadata",
	},
};

/** A language Hashi doesn't load renders plain text. */
export const Plain: Story = {
	args: {
		variant: "snippet",
		language: undefined,
		code: "Traceback (most recent call last):\n  File \"score.py\", line 27\nKeyError: 'tenure_months'",
		copyLabel: "Copy traceback",
	},
};

/** Long lines scroll and the right edge fades while there's more. */
export const LongLine: Story = {
	args: {
		variant: "snippet",
		code: 'df["churn_p"] = model.predict_proba(df[["tenure_months", "plan", "region", "seats", "mrr"]])[:, 1]',
	},
};
