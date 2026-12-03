import {
	FlaskConical,
	Layers,
	Search,
	ShieldCheck,
	Workflow,
	Zap,
	type LucideIcon,
} from "lucide-react";

import type { SignupBrand } from "./backdrop-palettes";

export type SignupSlide = {
	icon: LucideIcon;
	title: string;
	body: string;
};

/**
 * Showcase carousel copy per brand. Kitaru slides are the ones the
 * kitaru-cloud-signup app shipped with; ZenML slides describe the pipeline
 * control plane in the same plain register.
 */
export const SIGNUP_SLIDES: Record<SignupBrand, SignupSlide[]> = {
	kitaru: [
		{
			icon: Zap,
			title: "Traces you already have",
			body: "Hundreds of agent traces sit in Braintrust, Langfuse, or your OTel exporter. Kitaru reads them where they are.",
		},
		{
			icon: Search,
			title: "See what keeps breaking",
			body: "Kitaru runs an investigation across your traces. Sessions that fail the same way become cohorts with evaluators.",
		},
		{
			icon: FlaskConical,
			title: "Replay before you ship",
			body: "Experiments replay failed sessions with a different model, skill, or context. The loop runs on its own.",
		},
	],
	zenml: [
		{
			icon: Workflow,
			title: "Pipelines you can rerun",
			body: "Write a pipeline in Python and run it on your laptop. Run the same code on any stack when it is ready.",
		},
		{
			icon: Layers,
			title: "One stack, any cloud",
			body: "Swap orchestrators, artifact stores and experiment trackers with a stack change. The pipeline code stays as it is.",
		},
		{
			icon: ShieldCheck,
			title: "Every run on the record",
			body: "Lineage, artifacts and approvals live in one place, so every run can be traced back to the code and data behind it.",
		},
	],
};
