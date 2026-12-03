import {
	EditorCard,
	EditorGroup,
	EditorHead,
	EditorInput,
	useRowKeys,
} from "../EditorCard/EditorCard";

/** A repository as typed; blank ref and path mean the default branch and the URL's last segment */
export interface RepoDraft {
	url: string;
	ref: string;
	path: string;
}

const copy = {
	group: "Repositories",
	url: "URL",
	ref: "Ref",
	path: "Path",
	refPlaceholder: "Default branch",
	add: "Add repository",
	remove: (url: string) => (url ? `Remove ${url}` : "Remove repository"),
};

/** Where a repository clones to when its path is blank: the URL's last segment without `.git` */
export function defaultRepoPath(url: string) {
	return (
		url
			.trim()
			.replace(/\/+$/, "")
			.split("/")
			.pop()
			?.replace(/\.git$/, "") ?? ""
	);
}

export interface RepoEditorProps {
	repos: RepoDraft[];
	onChange: (repos: RepoDraft[]) => void;
	labels?: Partial<typeof copy>;
}

/** An environment's repositories (Paper 06 S2), cloned into the sandbox before setup runs. */
export function RepoEditor({ repos, onChange, labels }: RepoEditorProps) {
	const text = { ...copy, ...labels };
	const rows = useRowKeys(repos.length);
	const update = (index: number, change: Partial<RepoDraft>) =>
		onChange(
			repos.map((repo, at) => (at === index ? { ...repo, ...change } : repo))
		);
	return (
		<div data-slot="repo-editor">
			<EditorGroup
				listLabel={text.group}
				addLabel={text.add}
				onAdd={() => onChange([...repos, { url: "", ref: "", path: "" }])}
			>
				{repos.map((repo, index) => (
					<EditorCard key={rows.keys[index]}>
						<EditorHead
							removeLabel={text.remove(repo.url)}
							onRemove={() => {
								rows.removed(index);
								onChange(repos.filter((_, at) => at !== index));
							}}
						>
							<EditorInput
								label={text.url}
								value={repo.url}
								placeholder="https://github.com/acme/repo"
								onChange={(url) => update(index, { url })}
							/>
						</EditorHead>
						<div className="flex gap-2">
							<EditorInput
								label={text.ref}
								value={repo.ref}
								placeholder={text.refPlaceholder}
								onChange={(ref) => update(index, { ref })}
							/>
							<EditorInput
								label={text.path}
								value={repo.path}
								placeholder={defaultRepoPath(repo.url)}
								onChange={(path) => update(index, { path })}
							/>
						</div>
					</EditorCard>
				))}
			</EditorGroup>
		</div>
	);
}
