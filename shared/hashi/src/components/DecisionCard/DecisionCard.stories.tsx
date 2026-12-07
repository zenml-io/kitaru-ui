import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	ChevronRightIcon,
	CircleAlertIcon,
	CommandIcon,
	CornerDownLeftIcon,
} from "lucide-react";

import {
	ChoiceItem,
	ChoiceList,
	ChoiceOtherItem,
	ChoiceSummary,
	ChoiceSummaryItem,
} from "@zenml/hashi/components/ChoiceList";
import { Keys } from "@zenml/hashi/components/Keycap";
import { Property, PropertyList } from "@zenml/hashi/components/PropertyList";
import { SessionChip } from "@zenml/hashi/components/SessionChip";
import { Badge } from "@zenml/hashi/primitives/badge";
import { Button } from "@zenml/hashi/primitives/button";

import {
	DecisionCard,
	DecisionCardAnswer,
	DecisionCardBody,
	DecisionCardFooter,
	DecisionCardHead,
	DecisionCardHeader,
	DecisionCardSection,
	DecisionCardStatus,
} from "./DecisionCard";

const meta = {
	title: "Components/DecisionCard",
	component: DecisionCard,
	subcomponents: {
		DecisionCardHeader,
		DecisionCardHead,
		DecisionCardBody,
		DecisionCardFooter,
		DecisionCardStatus,
		DecisionCardAnswer,
		DecisionCardSection,
	},
	decorators: [
		(Story) => (
			<div className="w-170 max-w-full bg-card p-4">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof DecisionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const long =
	"After saving the four observations and whole-session verdicts in Kitaru, should I read the review and create the exact versioned cohort?";

const recommended = (
	<Badge variant="default" emphasis="light" radius="full">
		Recommended
	</Badge>
);

function Submit({ label, disabled }: { label: string; disabled?: boolean }) {
	return (
		<Button size="sm" disabled={disabled}>
			{label}
			<Keys
				keys={[<CommandIcon key="cmd" />, <CornerDownLeftIcon key="enter" />]}
				variant="inverse"
				size="sm"
				className="gap-0.5"
			/>
		</Button>
	);
}

function ReviewOptions({
	picked,
	focus,
	other,
	onPick,
	onOther,
}: {
	picked: number | null;
	focus?: number;
	other: string;
	onPick: (n: number) => void;
	onOther: (value: string) => void;
}) {
	const items = [
		{
			label: "Review saved — continue to cohort creation",
			description:
				"I’ll re-read the investigation, report answer/verdict coverage, show exact positive and excluded IDs, and create the cohort after confirmation.",
			badge: recommended,
		},
		{
			label: "Not yet — leave the investigation pending",
			description:
				"I’ll leave the durable review state unchanged and wait for you to return after reviewing.",
		},
	];
	return (
		<ChoiceList
			aria-labelledby="q"
			other={
				<ChoiceOtherItem
					index={3}
					label="Other answer"
					placeholder="Other…"
					value={other}
					onValueChange={onOther}
				/>
			}
		>
			{items.map((item, i) => (
				<ChoiceItem
					key={item.label}
					index={i + 1}
					{...item}
					checked={picked === i + 1}
					autoFocus={focus === i + 1}
					onClick={() => onPick(i + 1)}
				/>
			))}
		</ChoiceList>
	);
}

function OpenQuestion({
	initial = 1,
	typed = "",
	focus,
	pending,
}: {
	initial?: number | null;
	typed?: string;
	focus?: number;
	pending?: boolean;
}) {
	const [picked, setPicked] = useState<number | null>(typed ? 3 : initial);
	const [other, setOther] = useState(typed);
	return (
		<DecisionCard>
			<DecisionCardHeader kind="question">Needs you</DecisionCardHeader>
			<DecisionCardHead id="q">{long}</DecisionCardHead>
			<ReviewOptions
				picked={other ? 3 : picked}
				focus={focus}
				other={other}
				onPick={(n) => {
					setOther("");
					setPicked(n);
				}}
				onOther={(value) => {
					setOther(value);
					setPicked(value ? 3 : null);
				}}
			/>
			<DecisionCardFooter
				hint={pending ? "The Bot is finishing its turn…" : undefined}
			>
				<Submit label="Send answer" disabled={pending || !picked} />
			</DecisionCardFooter>
		</DecisionCard>
	);
}

export const Default: Story = { render: () => <OpenQuestion /> };

export const OtherTyping: Story = {
	render: () => (
		<OpenQuestion typed="Wait until Leo finishes the second control" />
	),
};

export const NothingChosen: Story = {
	render: () => <OpenQuestion initial={null} />,
};

export const MultiSelect: Story = {
	render: function Render() {
		const [picked, setPicked] = useState(["luna", "opus"]);
		const [other, setOther] = useState("");
		return (
			<DecisionCard>
				<DecisionCardHeader kind="question">Needs you</DecisionCardHeader>
				<DecisionCardHead id="models">Which models?</DecisionCardHead>
				<ChoiceList
					mode="multiple"
					aria-labelledby="models"
					other={
						<ChoiceOtherItem
							index={4}
							label="Other model"
							placeholder="Other…"
							value={other}
							onValueChange={setOther}
						/>
					}
				>
					{["luna", "opus", "haiku"].map((name, i) => (
						<ChoiceItem
							key={name}
							index={i + 1}
							label={name}
							checked={picked.includes(name)}
							onClick={() =>
								setPicked((all) =>
									all.includes(name)
										? all.filter((n) => n !== name)
										: [...all, name]
								)
							}
						/>
					))}
				</ChoiceList>
				<DecisionCardFooter>
					<Submit label="Send answer" />
				</DecisionCardFooter>
			</DecisionCard>
		);
	},
};

function SeveralQuestions({ pending }: { pending?: boolean }) {
	const [models, setModels] = useState<string[]>([]);
	return (
		<DecisionCard>
			<DecisionCardHeader kind="question">Needs you</DecisionCardHeader>
			<DecisionCardSection>
				<DecisionCardHead id="replay">Replay the cohort?</DecisionCardHead>
				<ChoiceList
					aria-labelledby="replay"
					other={
						<ChoiceOtherItem
							index={3}
							label="Other answer"
							placeholder="Other…"
							value=""
							onValueChange={() => {}}
						/>
					}
				>
					<ChoiceItem
						index={1}
						label="Yes, replay it"
						description="40 min, $6"
						badge={recommended}
						checked
					/>
					<ChoiceItem index={2} label="Not yet" />
				</ChoiceList>
			</DecisionCardSection>
			<DecisionCardSection>
				<DecisionCardHead id="models" className="pt-3 pb-2">
					Which models?
				</DecisionCardHead>
				<ChoiceList mode="multiple" aria-labelledby="models">
					{["luna", "opus", "haiku"].map((name, i) => (
						<ChoiceItem
							key={name}
							index={i + 4}
							label={name}
							checked={models.includes(name)}
							onClick={() =>
								setModels((all) =>
									all.includes(name)
										? all.filter((n) => n !== name)
										: [...all, name]
								)
							}
						/>
					))}
				</ChoiceList>
			</DecisionCardSection>
			<DecisionCardFooter
				hint={pending ? "The Bot is finishing its turn…" : undefined}
			>
				<Submit label="Send answer" disabled />
			</DecisionCardFooter>
		</DecisionCard>
	);
}

export const SeveralQuestionsOpen: Story = {
	render: () => <SeveralQuestions />,
};

export const Pending: Story = { render: () => <SeveralQuestions pending /> };

export const FreeText: Story = {
	render: () => (
		<DecisionCard>
			<DecisionCardHeader kind="question">Needs you</DecisionCardHeader>
			<DecisionCardHead className="py-4">Why now?</DecisionCardHead>
		</DecisionCard>
	),
};

export const Closed: Story = {
	render: () => (
		<DecisionCard tone="inactive">
			<DecisionCardHead>
				Which country are you watching from, and do you want me to find a legal
				streaming service, or help you open an episode you already have access
				to?
			</DecisionCardHead>
			<ChoiceSummary>
				<ChoiceSummaryItem
					label="Find legal streaming options"
					description="I’ll check where South Park is currently available in your country."
				/>
				<ChoiceSummaryItem
					label="Open a service I already use"
					description="Tell me the service name and I’ll help navigate to South Park."
				/>
			</ChoiceSummary>
			<DecisionCardFooter tone="inactive">
				<DecisionCardStatus tone="inactive">Not answered</DecisionCardStatus>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

function Answered({ children }: { children: ReactNode }) {
	return (
		<DecisionCard tone="success">
			<DecisionCardHead className="py-4">{long}</DecisionCardHead>
			<DecisionCardFooter tone="success">{children}</DecisionCardFooter>
		</DecisionCard>
	);
}

export const Answer: Story = {
	render: () => (
		<Answered>
			<DecisionCardStatus tone="success">
				Review saved — continue to cohort creation
			</DecisionCardStatus>
		</Answered>
	),
};

export const AnswerOwnWords: Story = {
	render: () => (
		<Answered>
			<DecisionCardStatus tone="success">
				Wait until Leo finishes the second control
			</DecisionCardStatus>
		</Answered>
	),
};

export const AnswerMultiSelect: Story = {
	render: () => (
		<DecisionCard tone="success">
			<DecisionCardHead className="py-4">Which models?</DecisionCardHead>
			<DecisionCardFooter tone="success">
				<DecisionCardStatus tone="success">luna, opus</DecisionCardStatus>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

export const AnswerSeveralQuestions: Story = {
	render: () => (
		<DecisionCard tone="success">
			<DecisionCardAnswer question="Replay the cohort?">
				<DecisionCardStatus tone="success">Yes, replay it</DecisionCardStatus>
			</DecisionCardAnswer>
			<DecisionCardAnswer question="Which models?">
				<DecisionCardStatus tone="success">luna, opus</DecisionCardStatus>
			</DecisionCardAnswer>
		</DecisionCard>
	),
};

export const AnswerLong: Story = {
	render: () => (
		<DecisionCard tone="success" compact className="w-90">
			<DecisionCardAnswer question="Replay the cohort?">
				<DecisionCardStatus tone="success">
					Yes, replay it, but only the first 100 sessions, and skip any session
					that already has a human review attached
				</DecisionCardStatus>
			</DecisionCardAnswer>
			<DecisionCardAnswer question="Which models?">
				<DecisionCardStatus tone="success">luna, opus</DecisionCardStatus>
			</DecisionCardAnswer>
			<DecisionCardFooter tone="destructive">
				<DecisionCardStatus tone="success">
					Environment updated.
				</DecisionCardStatus>
				<DecisionCardStatus tone="destructive" icon={CircleAlertIcon}>
					Bot update failed.
				</DecisionCardStatus>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

const approvalQuestion = (
	<>
		May I create a five-session Kitaru investigation for human review: the four
		affected sessions{" "}
		{["972af96", "af3233f", "a07a98b", "d81c9a9"].map((id, i) => (
			<span key={id}>
				<SessionChip id={id} fullId={`01a09048-6e8c-7240-835a-24c0e${id}`} />
				{i < 3 ? ", " : ", "}
			</span>
		))}
		plus completed no-tool-error counterexample{" "}
		<SessionChip id="65eda3a" fullId="01a09048-6e8c-7240-835a-24c0e65eda3a" />,
		using the required open-observation question and one direction-specific
		question about whether the tool input was valid and whether the failure was
		recovered?
	</>
);

const labelClass = "text-muted-foreground-text";

function ApprovalFacts({ expanded }: { expanded?: boolean }) {
	return (
		<PropertyList variant="profile" className="flex flex-col gap-2">
			<Property
				label="Touches"
				labelClassName={labelClass}
				value="Kitaru investigation and its five linked sessions"
			/>
			<Property
				label="Live effects"
				labelClassName={labelClass}
				value="Creates durable remote review state in the Kitaru workspace; it does not run the agent, call external tools, create a cohort, start evaluations, or launch a replay."
			/>
			<Property
				label="Cost"
				labelClassName={labelClass}
				value="No paid model or worker execution; only the normal Kitaru storage/API operation."
			/>
			<Property
				label="Code change"
				labelClassName={labelClass}
				value={
					<span className="flex items-center gap-2">
						1 file
						<span className="flex gap-1.5 font-mono">
							<span className="text-success-text">+{expanded ? 2 : 9}</span>
							<span className="text-destructive-text">−{expanded ? 1 : 2}</span>
						</span>
						<ChevronRightIcon
							aria-hidden
							className={`size-3 text-muted-foreground ${expanded ? "rotate-90" : ""}`}
						/>
					</span>
				}
			/>
		</PropertyList>
	);
}

function ApprovalOpen({ expanded }: { expanded?: boolean }) {
	return (
		<DecisionCard>
			<DecisionCardHeader kind="approval">
				Needs your approval
			</DecisionCardHeader>
			<DecisionCardHead>{approvalQuestion}</DecisionCardHead>
			<DecisionCardBody>
				<ApprovalFacts expanded={expanded} />
			</DecisionCardBody>
			<DecisionCardFooter>
				<Button size="sm" variant="outline">
					Not now
				</Button>
				<Button size="sm">
					Approve
					<Keys
						keys={[
							<CommandIcon key="cmd" />,
							<CornerDownLeftIcon key="enter" />,
						]}
						variant="inverse"
						size="sm"
						className="gap-0.5"
					/>
				</Button>
			</DecisionCardFooter>
		</DecisionCard>
	);
}

export const ApprovalOpenStory: Story = {
	name: "Approval open",
	render: () => <ApprovalOpen />,
};

export const ApprovalCodeChangeExpanded: Story = {
	render: () => <ApprovalOpen expanded />,
};

export const ApprovalApproved: Story = {
	render: () => (
		<DecisionCard tone="success">
			<DecisionCardHead>{approvalQuestion}</DecisionCardHead>
			<DecisionCardBody>
				<ApprovalFacts />
			</DecisionCardBody>
			<DecisionCardFooter tone="success">
				<DecisionCardStatus tone="success">Approved</DecisionCardStatus>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

export const ApprovalNotNow: Story = {
	render: () => (
		<DecisionCard tone="destructive">
			<DecisionCardHead>{approvalQuestion}</DecisionCardHead>
			<DecisionCardBody>
				<ApprovalFacts />
			</DecisionCardBody>
			<DecisionCardFooter tone="destructive">
				<DecisionCardStatus tone="destructive">Not now</DecisionCardStatus>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

function BotFacts() {
	return (
		<PropertyList variant="profile" className="flex flex-col gap-2">
			<Property
				label="Instructions"
				labelClassName="w-34 text-muted-foreground-text"
				value="Always open pull requests as drafts."
			/>
			<Property
				label="Environment variables"
				labelClassName="w-34 text-muted-foreground-text"
				mono
				value="LOG_LEVEL=debug"
			/>
		</PropertyList>
	);
}

export const BotUpdateOpen: Story = {
	render: () => (
		<DecisionCard>
			<DecisionCardHeader kind="bot-update">
				Needs your approval
			</DecisionCardHeader>
			<DecisionCardHead>
				May I save this rule and turn on debug logging?
			</DecisionCardHead>
			<DecisionCardBody>
				<BotFacts />
			</DecisionCardBody>
			<DecisionCardFooter>
				<Button size="sm" variant="outline">
					Not now
				</Button>
				<Button size="sm">
					Apply
					<Keys
						keys={[
							<CommandIcon key="cmd" />,
							<CornerDownLeftIcon key="enter" />,
						]}
						variant="inverse"
						size="sm"
						className="gap-0.5"
					/>
				</Button>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

export const BotUpdateApplied: Story = {
	render: () => (
		<DecisionCard tone="success">
			<DecisionCardHead>
				May I save this rule and turn on debug logging?
			</DecisionCardHead>
			<DecisionCardBody>
				<BotFacts />
			</DecisionCardBody>
			<DecisionCardFooter tone="success" className="gap-1">
				<DecisionCardStatus tone="success">
					Environment updated.
				</DecisionCardStatus>
				<DecisionCardStatus tone="success">Bot updated.</DecisionCardStatus>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

export const BotUpdatePartlyFailed: Story = {
	render: () => (
		<DecisionCard tone="destructive">
			<DecisionCardHead>
				May I save this rule and turn on debug logging?
			</DecisionCardHead>
			<DecisionCardBody>
				<BotFacts />
			</DecisionCardBody>
			<DecisionCardFooter tone="destructive" className="gap-1">
				<DecisionCardStatus tone="success">
					Environment updated.
				</DecisionCardStatus>
				<DecisionCardStatus tone="destructive" icon={CircleAlertIcon}>
					Bot update failed.
				</DecisionCardStatus>
				<Button size="sm" variant="outline">
					Retry
				</Button>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

export const NarrowQuestion: Story = {
	decorators: [
		(Story) => (
			<div className="w-90 max-w-full">
				<Story />
			</div>
		),
	],
	render: () => (
		<DecisionCard compact>
			<DecisionCardHeader kind="question">Needs you</DecisionCardHeader>
			<DecisionCardHead id="q">{long}</DecisionCardHead>
			<ReviewOptions picked={1} other="" onPick={() => {}} onOther={() => {}} />
			<DecisionCardFooter>
				<Button>Send answer</Button>
			</DecisionCardFooter>
		</DecisionCard>
	),
};

export const NarrowApproval: Story = {
	decorators: NarrowQuestion.decorators,
	render: () => (
		<DecisionCard compact>
			<DecisionCardHeader kind="approval">
				Needs your approval
			</DecisionCardHeader>
			<DecisionCardHead>{approvalQuestion}</DecisionCardHead>
			<DecisionCardBody>
				<ApprovalFacts />
			</DecisionCardBody>
			<DecisionCardFooter>
				<Button variant="outline">Not now</Button>
				<Button>Approve</Button>
			</DecisionCardFooter>
		</DecisionCard>
	),
};
