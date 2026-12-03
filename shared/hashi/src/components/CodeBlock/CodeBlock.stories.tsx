import type { Meta, StoryObj } from "@storybook/react-vite";

import { CodeBlock } from "./CodeBlock";

/**
 * `CodeBlock` renders a single CLI command or agent prompt: a dark terminal
 * chip for commands, or a bordered card box (optionally in prose voice) for
 * natural-language prompts. A hover-revealed `CopyButton` copies the full
 * `code` string. `language` colours the code with the `--code-*` tokens; no
 * scroll frame.
 */
const meta: Meta<typeof CodeBlock> = {
	title: "Components/CodeBlock",
	component: CodeBlock,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=1153-16",
		},
	},
	args: {
		code: "kitaru worker start --pool default",
		variant: "dark",
		copyable: true,
		prose: false,
	},
	argTypes: {
		variant: {
			control: "select",
			options: ["dark", "card"],
		},
	},
};

export default meta;
type Story = StoryObj<typeof CodeBlock>;

// ─── Default (controls-driven) ───────────────────────────────────────────────

export const Default: Story = {};

/** `language` colours the command; the dark chip swaps in its own code tokens. */
export const Highlighted: Story = {
	args: {
		code: 'kitaru worker start --pool "default" --replicas 2',
		language: "bash",
	},
};

export const HighlightedCard: Story = {
	args: {
		variant: "card",
		code: 'kitaru worker start --pool "default" --replicas 2',
		language: "bash",
	},
};

// ─── Variants ────────────────────────────────────────────────────────────────

export const Card: Story = {
	args: {
		code: "kitaru session import jsonl ./traces.jsonl",
		variant: "card",
	},
};

/**
 * Natural-language agent prompt: `card` variant with `prose` set, so the
 * text renders in Inter instead of the monospace command font.
 */
export const Prose: Story = {
	args: {
		code: "Install the Kitaru skills, then: register docs-agent from this repo.",
		variant: "card",
		prose: true,
	},
};

export const NoCopy: Story = {
	args: {
		code: "kitaru agent register --name docs-agent --entrypoint app.main.run_agent",
		copyable: false,
	},
};

// ─── Composed: onboarding door pair ──────────────────────────────────────────

/**
 * The onboarding "choose your door" pairing: a coding-agent prompt (card +
 * prose) beside the equivalent manual command (dark), using the canonical
 * CLI strings from the onboarding flow.
 */
export const Composed: Story = {
	name: "Composed — Onboarding door pair",
	render: () => (
		<div className="flex w-[420px] gap-3">
			<div className="flex grow basis-0 flex-col gap-2 rounded-md bg-secondary p-3">
				<div className="text-xs font-semibold text-foreground">
					Ask your coding agent
				</div>
				<CodeBlock
					code="Install the Kitaru skills, then: register docs-agent from this repo."
					variant="card"
					prose
				/>
			</div>
			<div className="flex grow basis-0 flex-col gap-2 rounded-md bg-secondary p-3">
				<div className="text-xs font-semibold text-foreground">
					Do it by hand
				</div>
				<CodeBlock code="kitaru agent register --name docs-agent --entrypoint app.main.run_agent" />
			</div>
		</div>
	),
};
