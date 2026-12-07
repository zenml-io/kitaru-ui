import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge } from "@zenml/hashi/primitives/badge";

import {
	ChoiceItem,
	ChoiceList,
	ChoiceOtherItem,
	ChoiceSummary,
	ChoiceSummaryItem,
} from "./ChoiceList";

const recommended = (
	<Badge variant="default" emphasis="light" radius="full">
		Recommended
	</Badge>
);

const meta = {
	title: "Components/ChoiceList",
	component: ChoiceList,
	decorators: [
		(Story) => (
			<div className="w-170 max-w-full bg-card py-3">
				<Story />
			</div>
		),
	],
	argTypes: {
		mode: { control: "inline-radio", options: ["single", "multiple"] },
	},
} satisfies Meta<typeof ChoiceList>;

export default meta;
type Story = StoryObj<typeof meta>;

function Single({ disabled }: { disabled?: boolean }) {
	const [picked, setPicked] = useState<number | null>(1);
	const [other, setOther] = useState("");
	return (
		<ChoiceList
			aria-label="Replay the cohort?"
			other={
				<ChoiceOtherItem
					index={3}
					label="Other answer"
					placeholder="Other…"
					value={other}
					disabled={disabled}
					onValueChange={(value) => {
						setOther(value);
						setPicked(value ? 3 : null);
					}}
				/>
			}
		>
			<ChoiceItem
				index={1}
				label="Yes, replay it"
				description="40 min, $6"
				badge={recommended}
				checked={picked === 1}
				disabled={disabled}
				onClick={() => setPicked(1)}
			/>
			<ChoiceItem
				index={2}
				label="Not yet"
				checked={picked === 2}
				disabled={disabled}
				onClick={() => setPicked(2)}
			/>
		</ChoiceList>
	);
}

export const Default: Story = { render: () => <Single /> };

export const Multiple: Story = {
	render: function Render() {
		const [picked, setPicked] = useState(["luna", "opus"]);
		const [other, setOther] = useState("");
		const toggle = (name: string) =>
			setPicked((all) =>
				all.includes(name) ? all.filter((n) => n !== name) : [...all, name]
			);
		return (
			<ChoiceList
				mode="multiple"
				aria-label="Which models?"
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
						onClick={() => toggle(name)}
					/>
				))}
			</ChoiceList>
		);
	},
};

export const Disabled: Story = { render: () => <Single disabled /> };

export const Summary: Story = {
	render: () => (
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
	),
};
