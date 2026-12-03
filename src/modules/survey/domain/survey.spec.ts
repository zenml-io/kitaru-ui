import { describe, expect, it } from "vitest";
import {
	buildSurveyMetadata,
	contactDetailsSchema,
	frameworkOptions,
	hasFinishedSurvey,
	questionsFromMetadata,
	questionsSchema,
	safeNextPath,
	surveyBackdropTheme,
	traceProviderOptions,
} from "./survey";

describe("survey rules", () => {
	it("uses the dark shader palette when dark mode is resolved", () => {
		expect(surveyBackdropTheme("dark")).toBe("dark");
		expect(surveyBackdropTheme("light")).toBe("light");
		expect(surveyBackdropTheme()).toBe("light");
	});

	it("requires the literal completion flag", () => {
		expect(hasFinishedSurvey({ finished_onboarding_survey: true })).toBe(true);
		expect(hasFinishedSurvey({ finished_onboarding_survey: "true" })).toBe(
			false
		);
	});

	it("requires a valid email only when one is supplied or newsletter is selected", () => {
		expect(
			contactDetailsSchema.safeParse({
				name: "Ada",
				workEmail: "",
				newsletter: false,
			}).success
		).toBe(true);
		expect(
			contactDetailsSchema.safeParse({
				name: "Ada",
				workEmail: "",
				newsletter: true,
			}).success
		).toBe(false);
		expect(
			contactDetailsSchema.safeParse({
				name: "Ada",
				workEmail: "invalid",
				newsletter: false,
			}).success
		).toBe(false);
	});

	it("merges metadata and removes a cleared email", () => {
		expect(
			buildSurveyMetadata(
				{ keep: true, work_email: "old@example.com" },
				{
					name: " Ada ",
					workEmail: "",
					newsletter: false,
					framework: "mastra",
					traceProvider: "none_yet",
				}
			)
		).toEqual({
			keep: true,
			name: "Ada",
			newsletter: false,
			framework: "mastra",
			trace_provider: "none_yet",
			finished_onboarding_survey: true,
		});
	});

	it("leaves new survey answers unselected", () => {
		expect(questionsFromMetadata({})).toEqual({
			framework: undefined,
			traceProvider: undefined,
		});
	});

	it("restores valid survey answers from metadata", () => {
		expect(
			questionsFromMetadata({
				framework: "pydantic_ai",
				trace_provider: "langfuse",
			})
		).toEqual({
			framework: "pydantic_ai",
			traceProvider: "langfuse",
		});
	});

	it("round-trips Arize Phoenix through survey metadata", () => {
		const metadata = buildSurveyMetadata(
			{},
			{
				name: "Ada",
				workEmail: "",
				newsletter: false,
				framework: "pydantic_ai",
				traceProvider: "phoenix",
			}
		);

		expect(metadata.trace_provider).toBe("phoenix");
		expect(questionsFromMetadata(metadata)).toEqual({
			framework: "pydantic_ai",
			traceProvider: "phoenix",
		});
	});

	it("round-trips MLflow through survey metadata", () => {
		const metadata = buildSurveyMetadata(
			{},
			{
				name: "Ada",
				workEmail: "",
				newsletter: false,
				framework: "pydantic_ai",
				traceProvider: "mlflow",
			}
		);

		expect(metadata.trace_provider).toBe("mlflow");
		expect(questionsFromMetadata(metadata)).toEqual({
			framework: "pydantic_ai",
			traceProvider: "mlflow",
		});
	});

	// An untouched radio group reads back as null, so that has to fail too, or
	// Continue would enable itself on a half-answered step.
	it("requires both answers, however the form reports a skipped one", () => {
		expect(
			questionsSchema.safeParse({
				framework: "mastra",
				traceProvider: "langfuse",
			}).success
		).toBe(true);
		for (const skipped of [undefined, null]) {
			expect(
				questionsSchema.safeParse({
					framework: skipped,
					traceProvider: "langfuse",
				}).success
			).toBe(false);
			expect(
				questionsSchema.safeParse({
					framework: "mastra",
					traceProvider: skipped,
				}).success
			).toBe(false);
		}
		expect(questionsSchema.safeParse({}).success).toBe(false);
	});

	// The provider list is what someone can say they use, not only what Kitaru can
	// import: Custom and None yet remain valid answers too.
	it("offers the frameworks and the trace providers", () => {
		expect(frameworkOptions.map(({ value }) => value)).toEqual([
			"pydantic_ai",
			"openai_agents_sdk",
			"langgraph",
			"vercel_ai_sdk",
			"mastra",
			"custom",
		]);
		expect(traceProviderOptions.map(({ value }) => value)).toEqual([
			"braintrust",
			"langfuse",
			"langsmith",
			"logfire",
			"mlflow",
			"phoenix",
			"custom",
			"none_yet",
		]);
	});

	it("only preserves safe internal destinations", () => {
		expect(safeNextPath("/sessions/123?tab=trace")).toBe(
			"/sessions/123?tab=trace"
		);
		expect(safeNextPath("https://example.com")).toBeUndefined();
		expect(safeNextPath("//example.com")).toBeUndefined();
		expect(safeNextPath("/survey")).toBeUndefined();
	});
});
