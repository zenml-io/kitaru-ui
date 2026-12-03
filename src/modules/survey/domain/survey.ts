import { agentTraceProviderOptions } from "@zenml/shared-kitaru/modules/agents";
import { z } from "zod";

export const frameworkOptions = [
	{ value: "pydantic_ai", label: "PydanticAI", language: "PY" },
	{ value: "openai_agents_sdk", label: "OpenAI Agents SDK", language: "PY" },
	{ value: "langgraph", label: "LangGraph", language: "PY" },
	{ value: "vercel_ai_sdk", label: "Vercel AI SDK", language: "TS" },
	{ value: "mastra", label: "Mastra", language: "TS" },
	{ value: "custom", label: "Custom", language: "ANY" },
] as const;
export const traceProviderOptions = agentTraceProviderOptions;

const frameworks = frameworkOptions.map(({ value }) => value) as [
	"pydantic_ai",
	"openai_agents_sdk",
	"langgraph",
	"vercel_ai_sdk",
	"mastra",
	"custom",
];
const traceProviders = traceProviderOptions.map(({ value }) => value) as [
	"braintrust",
	"langfuse",
	"langsmith",
	"logfire",
	"mlflow",
	"phoenix",
	"custom",
	"none_yet",
];

export const contactDetailsSchema = z
	.object({
		name: z.string().trim().min(1, "Enter your name"),
		workEmail: z.string().trim(),
		newsletter: z.boolean(),
	})
	.superRefine(({ workEmail, newsletter }, context) => {
		if (!workEmail && !newsletter) return;
		if (!z.email().safeParse(workEmail).success)
			context.addIssue({
				code: "custom",
				path: ["workEmail"],
				message: newsletter
					? "Enter your work email"
					: "Enter a valid work email",
			});
	});
/**
 * Both required: a half-answered description is worse than the coding agent
 * going and looking.
 *
 * An untouched radio group reads back as `null`, which fails these and leaves
 * Continue disabled, which is the intended outcome here.
 *
 * Accounts that finished onboarding before this step existed have no answer
 * stored and nothing sends them back through the survey, so they fall to the
 * resolver's default rather than to a branch of their own.
 */
export const questionsSchema = z.object({
	framework: z.enum(frameworks),
	traceProvider: z.enum(traceProviders),
});
export type ContactDetails = z.infer<typeof contactDetailsSchema>;
export type SurveyQuestions = z.infer<typeof questionsSchema>;
export type SurveyAnswers = ContactDetails & SurveyQuestions;

/** Answers to restore into the questions step. */
export function questionsFromMetadata(
	metadata: Record<string, unknown>
): Partial<SurveyQuestions> {
	return {
		framework: questionsSchema.shape.framework.safeParse(metadata.framework)
			.data,
		traceProvider: questionsSchema.shape.traceProvider.safeParse(
			metadata.trace_provider
		).data,
	};
}

export function surveyBackdropTheme(resolvedTheme?: string): "dark" | "light" {
	return resolvedTheme === "dark" ? "dark" : "light";
}

export function hasFinishedSurvey(metadata: Record<string, unknown>) {
	return metadata.finished_onboarding_survey === true;
}

export function buildSurveyMetadata(
	existing: Record<string, unknown>,
	answers: SurveyAnswers
) {
	const metadata: Record<string, unknown> = {
		...existing,
		name: answers.name.trim(),
		newsletter: answers.newsletter,
		finished_onboarding_survey: true,
	};
	if (answers.workEmail.trim()) metadata.work_email = answers.workEmail.trim();
	else delete metadata.work_email;
	metadata.framework = answers.framework;
	metadata.trace_provider = answers.traceProvider;
	return metadata;
}

export function safeNextPath(next: unknown): string | undefined {
	if (
		typeof next !== "string" ||
		!next.startsWith("/") ||
		next.startsWith("//")
	)
		return;
	const pathname = next.split(/[?#]/, 1)[0];
	if (pathname === "/login" || pathname === "/survey") return;
	return next;
}
