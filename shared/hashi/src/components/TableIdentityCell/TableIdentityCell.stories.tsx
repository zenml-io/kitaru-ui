import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Avatar, AvatarFallback } from "@zenml/hashi/primitives/avatar";
import { Badge } from "@zenml/hashi/primitives/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@zenml/hashi/primitives/table";
import { StatusDot } from "@zenml/hashi/components/StatusDot";

import { TableIdentityCell } from "./TableIdentityCell";

const meta: Meta<typeof TableIdentityCell> = {
	title: "Components/TableIdentityCell",
	component: TableIdentityCell,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=156-8",
		},
	},
	args: {
		title: "training_pipeline",
	},
	argTypes: {
		title: { control: "text" },
		subtitle: { control: "text" },
		titleCopyText: { control: "text" },
		subtitleCopyText: { control: "text" },
		subtitleMeta: { control: "text" },
	},
};

export default meta;
type Story = StoryObj<typeof TableIdentityCell>;

// ─── Story chrome ─────────────────────────────────────────────────────────────
// Small table context so truncation is visible: the identity cell sits in a
// `w-full max-w-0` td (the classic "take remaining width, allow truncate"
// table trick) next to a fixed status column.

function DemoTable({
	children,
	className = "max-w-xl",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className={`rounded-lg border bg-card ${className}`}>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Pipeline</TableHead>
						<TableHead>Status</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>{children}</TableBody>
			</Table>
		</div>
	);
}

// ---------------------------------------------------------------------------
// Default — 1-line minimal, args-driven
// ---------------------------------------------------------------------------

export const Default: Story = {
	render: (args) => (
		<DemoTable>
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell {...args} />
				</TableCell>
				<TableCell>
					<Badge variant="success">Completed</Badge>
				</TableCell>
			</TableRow>
		</DemoTable>
	),
};

// ---------------------------------------------------------------------------
// WithMedia — 1-line with a leading visual (StatusDot, Avatar)
// ---------------------------------------------------------------------------

/**
 * The `media` slot takes any element (status icon, Avatar, ColorDot) and is
 * `shrink-0`, so it never collapses when the title truncates.
 */
export const WithMedia: Story = {
	render: () => (
		<DemoTable>
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell
						media={<StatusDot status="active" />}
						title="production-traces"
					/>
				</TableCell>
				<TableCell>
					<Badge variant="success">Active</Badge>
				</TableCell>
			</TableRow>
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell
						media={<StatusDot status="error" />}
						title="nightly-eval-suite"
					/>
				</TableCell>
				<TableCell>
					<Badge variant="destructive">Error</Badge>
				</TableCell>
			</TableRow>
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell
						media={
							<Avatar size="sm">
								<AvatarFallback>HT</AvatarFallback>
							</Avatar>
						}
						title="Hamza Tahir"
					/>
				</TableCell>
				<TableCell>
					<Badge variant="secondary">Owner</Badge>
				</TableCell>
			</TableRow>
		</DemoTable>
	),
};

// ---------------------------------------------------------------------------
// FullTwoLine — media + meta + subtitle + hover copy buttons
// ---------------------------------------------------------------------------

/**
 * Everything at once: leading media, inline meta pill after the title, a
 * mono subtitle line, and hover-revealed copy buttons for both lines.
 * The second row swaps the title wrapper for a link via the `render` prop.
 */
export const FullTwoLine: Story = {
	render: () => (
		<DemoTable>
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell
						media={<StatusDot status="active" />}
						title="training_pipeline"
						titleCopyText="training_pipeline"
						meta={<Badge variant="outline">v2.4.1</Badge>}
						subtitle="run-3f2a81-44c9"
						subtitleCopyText="run-3f2a81-44c9"
					/>
				</TableCell>
				<TableCell>
					<Badge variant="success">Completed</Badge>
				</TableCell>
			</TableRow>
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell
						media={<StatusDot status="paused" />}
						title="feature_engineering"
						render={<a href="#" className="hover:underline" />}
						titleCopyText="feature_engineering"
						meta={<Badge variant="outline">v1.9.0</Badge>}
						subtitle="run-9b1c44-72e1"
						subtitleCopyText="run-9b1c44-72e1"
					/>
				</TableCell>
				<TableCell>
					<Badge variant="warning">Paused</Badge>
				</TableCell>
			</TableRow>
		</DemoTable>
	),
};

// ---------------------------------------------------------------------------
// SubtitleMeta — sans text on the secondary line
// ---------------------------------------------------------------------------

/**
 * `subtitleMeta` adds sans text to the secondary line, such as a schedule or a
 * description. It can stand alone (a scheduled trigger reads by its schedule)
 * or follow the mono id, which then keeps its width while the meta truncates.
 */
export const SubtitleMeta: Story = {
	render: () => (
		<DemoTable className="w-xl">
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell
						media={<StatusDot status="active" />}
						title="nightly_retrain"
						titleCopyText="nightly_retrain"
						subtitleMeta="Every day at 02:00"
					/>
				</TableCell>
				<TableCell>
					<Badge variant="success">Active</Badge>
				</TableCell>
			</TableRow>
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell
						media={<StatusDot status="active" />}
						title="ci-deploy-key"
						subtitle="3f2a81c9"
						subtitleCopyText="3f2a81c9-44d2-4b7e-9c1a-8e5f6a7b8c9d"
						subtitleMeta="Used by the release workflow to deploy production pipelines"
					/>
				</TableCell>
				<TableCell>
					<Badge variant="success">Active</Badge>
				</TableCell>
			</TableRow>
		</DemoTable>
	),
};

// ---------------------------------------------------------------------------
// Truncation — long titles and subtitles in a narrow column
// ---------------------------------------------------------------------------

/**
 * Both lines truncate independently while media, meta, and copy buttons keep
 * their width. Narrow the viewport (or this `max-w-xs` table) further and the
 * text shrinks first.
 */
export const Truncation: Story = {
	render: () => (
		<DemoTable className="max-w-xs">
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell
						media={<StatusDot status="active" />}
						title="customer_churn_feature_engineering_pipeline_v2_final"
						titleCopyText="customer_churn_feature_engineering_pipeline_v2_final"
						meta={<Badge variant="outline">v2.4.1</Badge>}
						subtitle="run-3f2a81c9-44d2-4b7e-9c1a-8e5f6a7b8c9d"
						subtitleCopyText="run-3f2a81c9-44d2-4b7e-9c1a-8e5f6a7b8c9d"
					/>
				</TableCell>
				<TableCell>
					<Badge variant="success">Completed</Badge>
				</TableCell>
			</TableRow>
			<TableRow>
				<TableCell className="w-full max-w-0">
					<TableIdentityCell title="short_name" subtitle="run-e210ab" />
				</TableCell>
				<TableCell>
					<Badge variant="warning">Running</Badge>
				</TableCell>
			</TableRow>
		</DemoTable>
	),
};
