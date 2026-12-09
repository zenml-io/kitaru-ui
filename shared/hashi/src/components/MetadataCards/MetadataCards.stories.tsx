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

/** A model version's metadata: plain values, a link, and structured values */
const MODEL_METADATA = {
	accuracy: 0.9412,
	framework: "xgboost",
	is_production_ready: true,
	model_registry_url:
		"https://mlflow.internal.example.com/#/models/churn_scoring/versions/14",
	feature_columns: ["tenure_months", "monthly_charges", "contract_type"],
	data_split: { train: 0.7, validation: 0.15, test: 0.15 },
	hyperparameters: {
		booster: "gbtree",
		max_depth: 6,
		learning_rate: 0.05,
		n_estimators: 400,
		regularization: { alpha: 0.1, lambda: 1.0, gamma: 0 },
		early_stopping: { rounds: 25, metric: "logloss", min_delta: 0.0001 },
		checkpoint: {
			every_n_rounds: 50,
			uri: "gs://zenml-artifacts/churn_scoring/checkpoints/2f6c1a9e-4b7d-4f1e-9c3a-8d2b5e7f0a11/epoch_400.ubj",
		},
	},
	confusion_matrix: [
		[1834, 112],
		[97, 957],
	],
	Evaluation: {
		dataset: "holdout_2025_03",
		sample_count: 3000,
		per_class: {
			churned: {
				precision: 0.8952,
				recall: 0.908,
				f1: 0.9016,
				support: 1054,
			},
			retained: {
				precision: 0.9498,
				recall: 0.9424,
				f1: 0.9461,
				support: 1946,
			},
		},
		thresholds: [
			{ threshold: 0.3, precision: 0.82, recall: 0.96 },
			{ threshold: 0.5, precision: 0.9, recall: 0.91 },
			{ threshold: 0.7, precision: 0.95, recall: 0.79 },
		],
		feature_importance: Object.fromEntries(
			Array.from({ length: 76 }, (_, index) => [
				`feature_${String(index + 1).padStart(2, "0")}_${["tenure", "charges", "support_tickets", "contract", "payment_method"][index % 5]}`,
				Number((0.3 / (index + 1)).toFixed(4)),
			])
		),
	},
};

/** Objects and nested lists show as a collapsible JSON tree under their key; big nodes start collapsed */
export const StructuredValues: Story = {
	args: { metadata: MODEL_METADATA },
};

export const Empty: Story = {
	args: { metadata: {} },
	play: async ({ canvas }) => {
		await expect(canvas.getByText("No metadata found")).toBeVisible();
	},
};
