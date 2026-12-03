import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { cn } from "@zenml/hashi/lib/utils";

import { CodeLines } from "./CodeLines";

const SCORE_STEP = [
	"@step",
	"def score_customers(",
	"    df: pd.DataFrame,",
	"    model: ClassifierMixin,",
	') -> Annotated[pd.DataFrame, "scores"]:',
	'    """Score every active customer."""',
	"    df = df[df.active]",
	'    X = df[["tenure_months", "plan"]]',
	'    df["churn_p"] = model.predict_proba(X)[:, 1]',
	'    return df[["customer_id", "churn_p"]]',
];

const SCORE_MODULE = [
	"import pandas as pd",
	"from zenml import step",
	"",
	"from churn.model import ChurnModel",
	"",
	"",
	"@step",
	"def score_customers(",
	"    features: pd.DataFrame,",
	"    model: ChurnModel,",
	") -> pd.DataFrame:",
	'    """Score each active customer with the churn model."""',
	"    df = features.copy()",
	"",
	"    # Drop customers who signed up after the snapshot.",
	'    cutoff = df["snapshot_date"].max()',
	'    df = df[df["signup_date"] <= cutoff]',
	"",
	"    if df.empty:",
	'        raise ValueError("No customers to score.")',
	"",
	'    df["plan"] = df["plan"].astype("category")',
	'    df = df.dropna(subset=["plan"])',
	"",
	"    # churn_model v6 was trained on these columns,",
	"    # tenure first.",
	'    X = df[["tenure_months", "plan"]]',
	"    scores = model.predict_proba(X)[:, 1]",
	"",
	"    return df.assign(churn_score=scores)",
];

/** The prototype tints the first line and docstring lines. */
function stepLineClass(line: string, index: number) {
	return cn(
		index === 0 && "text-success-text",
		line.trim().startsWith('"""') && "text-tertiary-foreground"
	);
}

const meta = {
	title: "Components/CodeLines",
	component: CodeLines,
	decorators: [
		(Story) => (
			<div className="w-[407px]">
				<Story />
			</div>
		),
	],
	args: {
		path: "steps/score.py",
		lines: SCORE_STEP,
		first: 20,
		errorLine: 27,
	},
} satisfies Meta<typeof CodeLines>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const block = canvasElement.querySelector('[data-slot="code-lines"]');
		await expect(block?.querySelectorAll("code")).toHaveLength(10);
		await expect(block?.textContent).toContain("Error on this line");
	},
};

export const NoError: Story = {
	args: { errorLine: undefined },
};

export const NoPath: Story = {
	args: { path: undefined },
};

export const FromLineOne: Story = {
	args: { first: 1, errorLine: 8 },
};

export const LongLines: Story = {
	args: {
		lines: [
			'    df["churn_p"] = model.predict_proba(df[["tenure_months", "plan", "region", "seats", "mrr"]])[:, 1]',
			'    return df[["customer_id", "churn_p"]]',
		],
		first: 26,
		errorLine: 26,
	},
};

/** The run's Code tab: the whole module, with the failure's message on its line. */
export const WithErrorNote: Story = {
	args: {
		path: "steps/score.py",
		lines: SCORE_MODULE,
		first: 1,
		errorLine: 27,
		errorNote: "KeyError: 'tenure_months'",
	},
	render: (args) => (
		<CodeLines
			{...args}
			lineClassName={(line) =>
				line.trim().startsWith("#") ? "text-tertiary-foreground" : undefined
			}
		/>
	),
	decorators: [
		(Story) => (
			<div className="w-[560px]">
				<Story />
			</div>
		),
	],
};

export const KaizenStep: Story = {
	args: { errorNote: undefined },
	render: (args) => (
		<div data-crop="code" className="w-[407px]">
			<CodeLines {...args} lineClassName={stepLineClass} />
		</div>
	),
	parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
};

/** `language` colours the lines with the `--code-*` tokens. */
export const Highlighted: Story = {
	args: { language: "python", errorLine: undefined },
};

/** Copy and download sit in the corner; each line keeps room to clear them. */
export const WithActions: Story = {
	args: {
		path: undefined,
		lines: SCORE_MODULE,
		first: 1,
		errorLine: undefined,
		language: "python",
		copyLabel: "Copy code",
		downloadName: "score.py",
	},
};

/** A panel's Code tab: fills the space on the cream background, no border. */
export const Flush: Story = {
	args: {
		path: undefined,
		lines: SCORE_MODULE,
		first: 1,
		errorLine: 27,
		errorNote: "KeyError: 'tenure_months'",
		language: "python",
		copyLabel: "Copy code",
		downloadName: "score.py",
		flush: true,
	},
	decorators: [
		(Story) => (
			<div className="flex min-h-[480px] w-[480px] flex-col bg-card">
				<Story />
			</div>
		),
	],
};

export const Dockerfile: Story = {
	args: {
		path: undefined,
		lines: [
			"FROM python:3.11-slim",
			"WORKDIR /app",
			"RUN pip install uv",
			"COPY requirements.txt .",
			"RUN uv pip install --no-cache-dir -r requirements.txt",
			"ENV ZENML_ENABLE_REPO_INIT_WARNINGS=False",
		],
		first: 1,
		errorLine: undefined,
		language: "dockerfile",
		copyLabel: "Copy Dockerfile",
	},
};
