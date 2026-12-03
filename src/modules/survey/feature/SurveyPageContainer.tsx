import type { KitaruUser } from "@/modules/users/domain/users";
import { useUpdateAccountMetadata } from "@/modules/users/business-logic/use-update-account-metadata";
import { zodResolver } from "@hookform/resolvers/zod";
import { GrainGradientBg } from "@zenml/hashi/components/GrainGradientBg";
import { KitaruLogo } from "@zenml/hashi/components/KitaruLogo";
import { useMotionPreference } from "@zenml/hashi/hooks/use-motion-preference";
import { Button } from "@zenml/hashi/primitives/button";
import { Card, CardContent, CardFooter } from "@zenml/hashi/primitives/card";
import { Checkbox } from "@zenml/hashi/primitives/checkbox";
import { Input } from "@zenml/hashi/primitives/input";
import { Label } from "@zenml/hashi/primitives/label";
import { useRouter } from "@tanstack/react-router";
import { useTheme } from "next-themes";
import { useState } from "react";
import {
	Controller,
	useForm,
	useWatch,
	type UseFormRegisterReturn,
} from "react-hook-form";
import { toast } from "sonner";
import {
	buildSurveyMetadata,
	contactDetailsSchema,
	frameworkOptions,
	questionsFromMetadata,
	questionsSchema,
	safeNextPath,
	surveyBackdropTheme,
	traceProviderOptions,
	type ContactDetails,
	type SurveyQuestions,
} from "../domain/survey";

type Props = { currentAccount: KitaruUser; next?: string };

export function SurveyPageContainer({ currentAccount, next }: Props) {
	// Kept after stepping back so the fields are still filled in, and so the
	// answer is not lost by revisiting an earlier step.
	const [contactDetails, setContactDetails] = useState<ContactDetails>();
	const [onContact, setOnContact] = useState(true);
	// Handed back on the way out rather than on submit: stepping back
	// mid-answer must not cost the two picks the developer already made.
	const [questions, setQuestions] = useState<Partial<SurveyQuestions>>();
	const updateAccount = useUpdateAccountMetadata();
	const router = useRouter();
	const { resolvedTheme } = useTheme();
	const backdropTheme = surveyBackdropTheme(resolvedTheme);
	const { reduced } = useMotionPreference();

	async function finish(answers: SurveyQuestions) {
		if (!contactDetails) return;
		try {
			await updateAccount.mutateAsync({
				accountId: currentAccount.id,
				metadata: buildSurveyMetadata(currentAccount.metadata, {
					...contactDetails,
					...answers,
				}),
			});
			const destination = safeNextPath(next) ?? "/agents";
			await router.history.push(destination);
		} catch {
			toast.error("We couldn't save your answers. Please try again.");
		}
	}

	return (
		<div className="fixed inset-0 overflow-y-auto bg-background text-foreground">
			<GrainGradientBg
				palette="kaizen"
				theme={backdropTheme}
				animate={!reduced}
				position="absolute"
			/>
			<KitaruLogo className="absolute top-6 left-6 z-10 h-7 w-auto text-foreground lg:top-12 lg:left-12" />
			<main className="relative mx-auto flex min-h-full w-full max-w-xl flex-col items-center justify-center px-4 py-24 sm:px-6">
				<Card className="w-full max-w-[680px] gap-0 p-0 shadow-lg">
					<CardContent className="px-8 py-6">
						{onContact || !contactDetails ? (
							<ContactForm
								currentAccount={currentAccount}
								details={contactDetails}
								onSubmit={(details) => {
									setContactDetails(details);
									setOnContact(false);
								}}
							/>
						) : (
							<QuestionsForm
								initial={currentAccount.metadata}
								selected={questions}
								isSubmitting={updateAccount.isPending}
								onBack={(picked) => {
									setQuestions(picked);
									setOnContact(true);
								}}
								onSubmit={finish}
							/>
						)}
					</CardContent>
					<CardFooter />
				</Card>
			</main>
		</div>
	);
}

function metadataString(metadata: Record<string, unknown>, key: string) {
	return typeof metadata[key] === "string" ? metadata[key] : undefined;
}

function ContactForm({
	currentAccount,
	details,
	onSubmit,
}: {
	currentAccount: KitaruUser;
	/** What they already typed, when they have stepped back to change it. */
	details?: ContactDetails;
	onSubmit: (values: ContactDetails) => void;
}) {
	const storedNewsletter = currentAccount.metadata.newsletter;
	const form = useForm<ContactDetails>({
		mode: "onChange",
		resolver: zodResolver(contactDetailsSchema),
		defaultValues: details ?? {
			name:
				metadataString(currentAccount.metadata, "name") ?? currentAccount.name,
			workEmail:
				metadataString(currentAccount.metadata, "work_email") ??
				currentAccount.email ??
				"",
			newsletter:
				typeof storedNewsletter === "boolean" ? storedNewsletter : true,
		},
	});
	return (
		<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
			<header className="flex items-center justify-between border-b pb-5">
				<h1 className="text-sm font-semibold uppercase">
					Tell us about yourself
				</h1>
			</header>
			<p className="text-sm text-muted-foreground">
				We’ll use this to personalize your Kitaru setup.
			</p>
			<div className="space-y-2">
				<Label htmlFor="survey-name">Name</Label>
				<Input
					id="survey-name"
					autoComplete="name"
					{...form.register("name")}
				/>
				{form.formState.errors.name && (
					<p className="text-sm text-destructive">
						{form.formState.errors.name.message}
					</p>
				)}
			</div>
			<div className="space-y-2">
				<Label htmlFor="survey-email">Work email</Label>
				<Input
					id="survey-email"
					type="email"
					autoComplete="email"
					placeholder="you@company.com"
					{...form.register("workEmail")}
				/>
				{form.formState.errors.workEmail && (
					<p className="text-sm text-destructive">
						{form.formState.errors.workEmail.message}
					</p>
				)}
			</div>
			<div className="flex items-start gap-2">
				<Controller
					control={form.control}
					name="newsletter"
					render={({ field }) => (
						<Checkbox
							id="survey-newsletter"
							checked={field.value}
							onCheckedChange={(checked) => field.onChange(checked === true)}
						/>
					)}
				/>
				<Label htmlFor="survey-newsletter" className="leading-5 font-normal">
					Keep me updated with Kitaru news and recommendations.
				</Label>
			</div>
			<div className="flex justify-end">
				<Button type="submit" disabled={!form.formState.isValid}>
					Continue
				</Button>
			</div>
		</form>
	);
}

function QuestionsForm({
	initial,
	selected: alreadyPicked,
	isSubmitting,
	onBack,
	onSubmit,
}: {
	initial: Record<string, unknown>;
	/** Kept when they step back, so the answers survive the round trip. */
	selected?: Partial<SurveyQuestions>;
	isSubmitting: boolean;
	onBack: (picked: Partial<SurveyQuestions>) => void;
	onSubmit: (values: SurveyQuestions) => void;
}) {
	const form = useForm<SurveyQuestions>({
		// Continue reads `isValid`, which the library documents as applicable in
		// onChange, onTouched and onBlur mode.
		mode: "onChange",
		resolver: zodResolver(questionsSchema),
		defaultValues: alreadyPicked ?? questionsFromMetadata(initial),
	});
	const selected = useWatch({ control: form.control });
	return (
		<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
			<header className="border-b pb-5">
				<h1 className="font-mono text-xs font-semibold text-muted-foreground uppercase">
					About your agent
				</h1>
			</header>
			<div className="border-b pb-6">
				<ChoiceQuestion
					label="Which framework is the agent built on?"
					description="Python and TypeScript are both first-class."
					options={frameworkOptions}
					selected={selected.framework}
					registration={form.register("framework")}
				/>
			</div>
			<ChoiceQuestion
				label="Where do its traces live today?"
				options={traceProviderOptions}
				selected={selected.traceProvider}
				registration={form.register("traceProvider")}
			/>
			<div className="flex justify-between">
				<Button
					type="button"
					variant="outline"
					onClick={() => onBack(form.getValues())}
					disabled={isSubmitting}
				>
					Previous
				</Button>
				<Button
					type="submit"
					disabled={!form.formState.isValid || isSubmitting}
				>
					{isSubmitting ? "Saving…" : "Continue"}
				</Button>
			</div>
		</form>
	);
}

function ChoiceQuestion({
	label,
	description,
	options,
	selected,
	registration,
}: {
	label: string;
	description?: string;
	options: ReadonlyArray<{
		value: string;
		label: string;
		language?: string;
	}>;
	/** Null is how an untouched radio group reports itself. */
	selected?: string | null;
	registration: UseFormRegisterReturn;
}) {
	return (
		<fieldset className="space-y-2">
			<legend className="text-sm font-semibold">{label}</legend>
			{description && (
				<p className="text-xs text-muted-foreground">{description}</p>
			)}
			<div className="flex flex-wrap gap-2">
				{options.map((option) => (
					<label
						key={option.value}
						className="flex h-8 cursor-pointer items-center gap-2 rounded-md border border-input px-3 text-sm font-medium has-[:checked]:border-primary has-[:checked]:bg-primary-muted has-[:checked]:text-primary"
					>
						<input
							className="sr-only"
							type="radio"
							value={option.value}
							checked={selected === option.value}
							{...registration}
						/>
						{option.label}
						{option.language && (
							<span className="font-mono text-2xs leading-3 font-semibold tracking-[0.04em] text-muted-foreground">
								{option.language}
							</span>
						)}
					</label>
				))}
			</div>
		</fieldset>
	);
}
