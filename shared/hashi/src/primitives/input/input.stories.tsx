import type { Meta, StoryObj } from "@storybook/react-vite";
import { KeyRound, Search, Server } from "lucide-react";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../select/select";
import { Textarea } from "../textarea/textarea";
import { Input } from "./input";

const meta: Meta<typeof Input> = {
	title: "Primitives/Input",
	component: Input,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=66-11",
		},
	},
	args: {
		placeholder: "Placeholder text",
		disabled: false,
	},
	argTypes: {
		type: {
			control: "select",
			options: ["text", "email", "password", "url", "number", "search", "file"],
		},
		disabled: { control: "boolean" },
	},
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {};

export const Types: Story = {
	render: () => (
		<div className="flex max-w-sm flex-col gap-4">
			<Input type="text" placeholder="Pipeline name" />
			<Input type="email" placeholder="zuri@zenml.io" />
			<Input type="password" placeholder="Password" />
			<Input type="url" placeholder="https://zenml.io" />
			<Input type="number" placeholder="0" />
			<Input type="search" placeholder="Search runs..." />
		</div>
	),
};

export const States: Story = {
	render: () => (
		<div className="flex max-w-sm flex-col gap-4">
			<Input placeholder="Idle — no value" />
			<Input aria-label="Idle field" defaultValue="zenml-eu-central" />
			<Input disabled placeholder="Disabled field" />
			<Input
				aria-label="Read-only field"
				disabled
				defaultValue="read-only-value"
			/>
			<Input
				aria-label="Invalid field"
				aria-invalid="true"
				defaultValue="bad-config-value"
			/>
		</div>
	),
};

export const WithLeadingIcon: Story = {
	render: () => (
		<div className="flex max-w-sm flex-col gap-4">
			<div className="relative">
				<Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
				<Input placeholder="Search pipelines..." className="pl-9" />
			</div>
			<div className="relative">
				<Server className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
				<Input placeholder="Stack name" className="pl-9" />
			</div>
			<div className="relative">
				<KeyRound className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
				<Input type="password" placeholder="Secret value" className="pl-9" />
			</div>
		</div>
	),
};

export const ErrorState: Story = {
	render: () => (
		<div className="flex max-w-sm flex-col gap-2">
			<Input
				aria-label="Stack reference"
				aria-invalid="true"
				defaultValue="invalid-stack-ref"
				aria-describedby="error-hint"
			/>
			<p id="error-hint" className="text-xs text-destructive">
				Stack component not found in this workspace.
			</p>
		</div>
	),
};

export const FileUpload: Story = {
	render: () => (
		<div className="flex max-w-sm flex-col gap-1.5">
			<Input
				type="file"
				aria-label="Upload config file"
				accept=".yaml,.yml,.json"
			/>
		</div>
	),
};

/**
 * Realistic composed example: a settings-style form with label, helper text,
 * and an inline search filter — patterns that appear throughout the app.
 */
export const Composed: Story = {
	render: () => (
		<div className="flex max-w-sm flex-col gap-6">
			<div className="flex flex-col gap-1.5">
				<label htmlFor="stack-name" className="text-sm font-medium">
					Stack name
				</label>
				<Input id="stack-name" defaultValue="zenml-eu-central" />
				<p className="text-xs text-muted-foreground">
					Must be unique within the workspace.
				</p>
			</div>

			<div className="flex flex-col gap-1.5">
				<label htmlFor="artifact-store-uri" className="text-sm font-medium">
					Artifact store URI
				</label>
				<div className="relative">
					<Server className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						id="artifact-store-uri"
						type="url"
						placeholder="gs://my-bucket/artifacts"
						className="pl-9"
					/>
				</div>
			</div>

			<div className="flex flex-col gap-1.5">
				<label htmlFor="api-token" className="text-sm font-medium">
					API token
				</label>
				<Input
					id="api-token"
					type="password"
					placeholder="zenml_…"
					aria-invalid="true"
				/>
				<p className="text-xs text-destructive">
					Token has expired. Rotate it in API Keys.
				</p>
			</div>

			<div className="flex flex-col gap-1.5">
				<label htmlFor="member-search" className="text-sm font-medium">
					Invite member
				</label>
				<div className="relative">
					<Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						id="member-search"
						type="email"
						placeholder="name@company.com"
						className="pl-9"
					/>
				</div>
			</div>
		</div>
	),
};

const kaizenFieldColumns = [407, 294] as const;

/**
 * Kaizen's Bot form fields at the new-bot form's two column widths (1440 and
 * 400 viewports). Padded layout keeps both columns on whole pixels, so text
 * renders the way it does in the form.
 */
export const KaizenFieldSet: Story = {
	parameters: { layout: "padded" },
	render: () => (
		<div className="flex flex-wrap items-start gap-8">
			{kaizenFieldColumns.map((width) => (
				<div
					key={width}
					data-width={width}
					className={
						width === 407
							? "flex w-[407px] flex-col gap-4"
							: "flex w-[294px] flex-col gap-4"
					}
				>
					<div className="flex flex-col gap-1.5">
						<label htmlFor={`bot-name-${width}`} className="text-label">
							Name
						</label>
						<Input id={`bot-name-${width}`} placeholder="Atlas" />
					</div>
					<div className="flex flex-col gap-1.5">
						<label htmlFor={`bot-instructions-${width}`} className="text-label">
							Instructions
						</label>
						<Textarea
							id={`bot-instructions-${width}`}
							rows={6}
							placeholder="How this Bot should work, what it may touch, and how it reports."
							className="font-mono text-xs leading-5 md:text-xs md:leading-5"
						/>
					</div>
					<div className="flex flex-col gap-1.5">
						<span className="text-label">Bot</span>
						<Select>
							<SelectTrigger aria-label="Bot" className="w-full">
								<SelectValue placeholder="Pick a Bot" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="atlas">Atlas</SelectItem>
								<SelectItem value="scout">Scout</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="flex flex-col gap-1.5">
						<span className="text-label">Environment</span>
						<Select>
							<SelectTrigger aria-label="Environment" className="w-full">
								<SelectValue placeholder="Choose an environment" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="production">Production</SelectItem>
								<SelectItem value="staging">Staging</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</div>
			))}
		</div>
	),
};
