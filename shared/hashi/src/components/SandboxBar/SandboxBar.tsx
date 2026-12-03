import { CopyIcon, CheckIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { useCopy } from "@zenml/hashi/hooks/use-copy";
import { Button } from "@zenml/hashi/primitives/button";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import { Spinner } from "../Spinner/Spinner";

export type SandboxBarStatus = "live" | "starting" | "asleep";

export interface SandboxBarLabels {
	sandbox: string;
	live: string;
	starting: string;
	asleep: string;
	wake: string;
	copy: string;
	copySsh: string;
	copied: string;
}

const defaultLabels: SandboxBarLabels = {
	sandbox: "Sandbox",
	live: "Live",
	starting: "Starting",
	asleep: "Sandbox asleep",
	wake: "Wake",
	copy: "Copy",
	copySsh: "Copy SSH command",
	copied: "Copied",
};

export interface SandboxBarProps {
	/** `card`: the 48px foot of the floating card. `panel`: the 56px foot of the docked panel, which spells out the SSH command */
	variant: "card" | "panel";
	status: SandboxBarStatus;
	/** The SSH command while the sandbox runs */
	ssh?: string;
	/** "Valid until 10:14", shown beside the command in the panel */
	validUntil?: string;
	onWake?: () => void;
	labels?: Partial<SandboxBarLabels>;
	className?: string;
}

/** The sandbox's state at the foot of the outputs card or panel: live with its SSH command, starting, or asleep with Wake. */
export function SandboxBar({
	variant,
	status,
	ssh,
	validUntil,
	onWake,
	labels: overrides,
	className,
}: SandboxBarProps) {
	const labels = { ...defaultLabels, ...overrides };
	const { copied, copy } = useCopy();
	const panel = variant === "panel";
	const frame = cn(
		"border-border flex shrink-0 items-center border-t pl-4",
		panel ? "h-14 gap-3 pr-3" : "h-12 gap-2 pr-2.5",
		className
	);

	if (status === "asleep")
		return (
			<div data-slot="sandbox-bar" data-status={status} className={frame}>
				<span
					className={cn(
						"text-body min-w-0 grow truncate",
						panel ? "text-muted-foreground" : "text-foreground font-medium"
					)}
				>
					{labels.asleep}
				</span>
				<Button type="button" variant="outline" size="sm" onClick={onWake}>
					{labels.wake}
				</Button>
			</div>
		);

	if (panel && status === "live" && ssh)
		return (
			<div data-slot="sandbox-bar" data-status={status} className={frame}>
				<code className="min-w-0 grow truncate font-mono text-label text-foreground">
					{ssh}
				</code>
				{validUntil && (
					<span className="shrink-0 text-label text-tertiary-foreground">
						{validUntil}
					</span>
				)}
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={() => copy(ssh)}
				>
					{copied ? labels.copied : labels.copy}
				</Button>
			</div>
		);

	return (
		<div data-slot="sandbox-bar" data-status={status} className={frame}>
			<span className="text-body font-medium text-foreground">
				{labels.sandbox}
			</span>
			<span
				role="status"
				className="flex grow items-center gap-1.5 text-label text-muted-foreground"
			>
				{status === "live" ? (
					<span aria-hidden className="size-1.5 rounded-full bg-success" />
				) : (
					<Spinner size={12} />
				)}
				{status === "live" ? labels.live : labels.starting}
			</span>
			{status === "live" && ssh && (
				<IconButton
					type="button"
					variant="ghost"
					size="icon-sm"
					label={copied ? labels.copied : labels.copySsh}
					icon={
						copied ? (
							<CheckIcon aria-hidden className="size-4 text-success" />
						) : (
							<CopyIcon
								aria-hidden
								strokeWidth={1.5}
								className="size-4 text-muted-foreground-text"
							/>
						)
					}
					onClick={() => copy(ssh)}
				/>
			)}
		</div>
	);
}
