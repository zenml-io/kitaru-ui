import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { MetadataCards } from "./MetadataCards";

/** A training run's metadata: loose values plus categorized groups */
const RUN_METADATA = {
	accuracy: 0.982,
	f1_score: 0.947,
	epochs: 20,
	framework: "pytorch",
	tags: ["churn", "weekly-retrain"],
	Training: {
		sample_count: 12000,
		feature_names: ["tenure_months", "monthly_charges", "contract_type"],
		learning_rate: 0.001,
		notes: "Evaluation completed on the March holdout set",
	},
	Environment: {
		python_version: "3.11.9",
		zenml_version: "0.84.0",
		orchestrator: "vertex",
	},
};

/**
 * A resource's metadata as cards: loose values under "Uncategorized", each
 * nested object as its own card, with a key filter. `http(s)` values render
 * as links; anything else (e.g. `javascript:`) stays plain text.
 */
const meta = {
	title: "Components/MetadataCards",
	component: MetadataCards,
	parameters: { layout: "fullscreen" },
	args: { metadata: RUN_METADATA },
	render: (args) => (
		<div className="w-[1000px] bg-background">
			<MetadataCards {...args} />
		</div>
	),
} satisfies Meta<typeof MetadataCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)
		).toEqual(["Uncategorized", "Training", "Environment"]);
	},
};

/** Typing in the filter keeps only the keys that match, across cards */
export const Filtering: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(
			canvas.getByRole("textbox", { name: "Filter metadata keys" }),
			"version"
		);
		await expect(canvas.getByText("python_version")).toBeVisible();
		await expect(canvas.queryByText("accuracy")).toBeNull();
		await expect(canvas.queryByText("Uncategorized")).toBeNull();
	},
};

/** A filter nothing matches */
export const NoMatches: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(
			canvas.getByRole("textbox", { name: "Filter metadata keys" }),
			"gpu_count"
		);
		await expect(canvas.getByText("No metadata matches")).toBeVisible();
	},
};

/** Safe URLs open in a new tab; other schemes stay plain text */
export const UrlValues: Story = {
	args: {
		metadata: {
			experiment_tracker_url:
				"https://mlflow.internal.example.com/#/experiments/12/runs/4f2a9c1e",
			model_card: "http://models.example.com/churn_scoring/v14",
			unsafe_link: "javascript:alert(1)",
			artifact_uri: "gs://zenml-artifacts/churn_scoring/trained_model/14",
		},
	},
	play: async ({ canvas, canvasElement }) => {
		await expect(canvas.getAllByRole("link")).toHaveLength(2);
		await expect(canvas.getByText("javascript:alert(1)")).toBeVisible();
		await expect(
			canvasElement.querySelector('a[href^="javascript:"]')
		).toBeNull();
	},
};

/** Long values show in full across lines, not cut off on one */
export const LongValues: Story = {
	args: {
		metadata: {
			prompt:
				"You are a churn analyst. Given the customer's last twelve months of usage, billing and support history, explain in two sentences why they are likely to cancel and suggest one retention offer.",
			artifact_uri:
				"gs://zenml-artifacts/churn_scoring/trained_model/14/2f6c1a9e-4b7d-4f1e-9c3a-8d2b5e7f0a11/model.pkl",
			stack_trace:
				'Traceback (most recent call last):\n  File "steps/train.py", line 42, in train\n    model.fit(X, y)\nValueError: Input contains NaN',
			epochs: 20,
		},
	},
	play: async ({ canvas }) => {
		const value = canvas.getByText(/^You are a churn analyst/);
		await expect(value.className).toContain("whitespace-pre-wrap");
		await expect(value.className).not.toContain("truncate");
	},
};

export const Empty: Story = {
	args: { metadata: {} },
	play: async ({ canvas }) => {
		await expect(canvas.getByText("No metadata found")).toBeVisible();
	},
};
