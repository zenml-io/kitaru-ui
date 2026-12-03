import { Field } from "@zenml/hashi/components/Field";
import { Textarea } from "@zenml/hashi/primitives/textarea";

import {
	EditorCard,
	EditorGroup,
	EditorHead,
	EditorInput,
	useRowKeys,
} from "../EditorCard/EditorCard";

export type SkillDraft =
	| { type: "git"; name: string; url: string; ref: string }
	| { type: "inline"; name: string; content: string };

const copy = {
	git: "From git",
	inline: "Written here",
	url: "Repository URL",
	name: "Skill name",
	ref: "Ref",
	content: "SKILL.md",
	addGit: "Add git skill",
	addInline: "Write a skill",
	remove: (name: string) => (name ? `Remove ${name}` : "Remove skill"),
};

export interface SkillEditorProps {
	skills: SkillDraft[];
	onChange: (skills: SkillDraft[]) => void;
	labels?: Partial<typeof copy>;
}

/** A bot's skills (Paper 05 B2): pulled from a git repository, or written here as a SKILL.md. */
export function SkillEditor({ skills, onChange, labels }: SkillEditorProps) {
	const text = { ...copy, ...labels };
	const rows = useRowKeys(skills.length);
	const update = (index: number, change: Partial<SkillDraft>) =>
		onChange(
			skills.map((skill, at) =>
				at === index ? ({ ...skill, ...change } as SkillDraft) : skill
			)
		);
	const remove = (index: number) => {
		rows.removed(index);
		onChange(skills.filter((_, at) => at !== index));
	};
	const entries = skills.map((skill, index) => ({ skill, index }));

	return (
		<div data-slot="skill-editor" className="flex flex-col gap-3">
			<EditorGroup
				label={text.git}
				addLabel={text.addGit}
				onAdd={() =>
					onChange([...skills, { type: "git", name: "", url: "", ref: "main" }])
				}
			>
				{entries.map(({ skill, index }) =>
					skill.type === "git" ? (
						<EditorCard key={rows.keys[index]}>
							<EditorHead
								removeLabel={text.remove(skill.name)}
								onRemove={() => remove(index)}
							>
								<EditorInput
									label={text.url}
									value={skill.url}
									placeholder="https://github.com/…"
									onChange={(url) => update(index, { url })}
								/>
							</EditorHead>
							<div className="flex gap-2">
								<EditorInput
									label={text.name}
									value={skill.name}
									onChange={(name) => update(index, { name })}
								/>
								<EditorInput
									label={text.ref}
									value={skill.ref}
									onChange={(ref) => update(index, { ref })}
								/>
							</div>
						</EditorCard>
					) : null
				)}
			</EditorGroup>
			<EditorGroup
				label={text.inline}
				addLabel={text.addInline}
				onAdd={() =>
					onChange([...skills, { type: "inline", name: "", content: "" }])
				}
			>
				{entries.map(({ skill, index }) =>
					skill.type === "inline" ? (
						<EditorCard key={rows.keys[index]}>
							<EditorHead
								removeLabel={text.remove(skill.name)}
								onRemove={() => remove(index)}
							>
								<EditorInput
									label={text.name}
									value={skill.name}
									onChange={(name) => update(index, { name })}
								/>
							</EditorHead>
							<SkillContent
								label={text.content}
								value={skill.content}
								onChange={(content) => update(index, { content })}
							/>
						</EditorCard>
					) : null
				)}
			</EditorGroup>
		</div>
	);
}

function SkillContent({
	label,
	value,
	onChange,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<Field label={label}>
			{(id) => (
				<Textarea
					id={id}
					value={value}
					spellCheck={false}
					onChange={(event) => onChange(event.target.value)}
					className="h-[98px] resize-y px-2.5 py-2 font-mono text-xs leading-5 md:text-xs md:leading-5"
				/>
			)}
		</Field>
	);
}
