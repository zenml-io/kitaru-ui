import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlertIcon, EllipsisIcon } from "lucide-react";
import { expect, fn, within } from "storybook/test";

import { Field } from "@zenml/hashi/components/Field";
import { FormSection } from "@zenml/hashi/components/FormSection";
import { Button } from "@zenml/hashi/primitives/button";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import { Input } from "@zenml/hashi/primitives/input";
import { Textarea } from "@zenml/hashi/primitives/textarea";

import { BOT_FORM } from "../../storybook/fixtures";
import { FormPanel } from "./FormPanel";

const onClose = fn();

const meta = {
	title: "Components/FormPanel",
	component: FormPanel,
	decorators: [
		(Story) => (
			<div className="flex h-[882px] w-[440px]">
				<Story />
			</div>
		),
	],
	args: {
		title: BOT_FORM.title,
		subtitle: BOT_FORM.subtitle,
		closeLabel: BOT_FORM.close,
		onClose,
		onSubmit: fn(),
		footer: (
			<>
				<Button type="button" variant="outline" onClick={onClose}>
					{BOT_FORM.cancel}
				</Button>
				<Button type="submit" disabled>
					{BOT_FORM.create}
				</Button>
			</>
		),
		children: (
			<>
				<FormSection {...BOT_FORM.sections.details}>
					<Field label={BOT_FORM.name.label}>
						{(id) => (
							<Input
								id={id}
								placeholder={BOT_FORM.name.placeholder}
								autoFocus
							/>
						)}
					</Field>
					<Field
						label={BOT_FORM.identifier.label}
						help={BOT_FORM.identifier.help}
					>
						{(id) => (
							<Input
								id={id}
								placeholder={BOT_FORM.identifier.placeholder}
								className="font-mono"
							/>
						)}
					</Field>
					<Field
						label={BOT_FORM.description.label}
						help={BOT_FORM.description.help}
					>
						{(id) => (
							<Input id={id} placeholder={BOT_FORM.description.placeholder} />
						)}
					</Field>
				</FormSection>
				<FormSection {...BOT_FORM.sections.instructions}>
					<Field label={BOT_FORM.instructions.label}>
						{(id) => (
							<Textarea
								id={id}
								rows={6}
								placeholder={BOT_FORM.instructions.placeholder}
								className="font-mono text-label leading-5 md:text-label md:leading-5"
							/>
						)}
					</Field>
				</FormSection>
				<FormSection {...BOT_FORM.sections.skills}>
					<p className="text-body text-secondary-foreground">
						{BOT_FORM.noGitSkills}
					</p>
				</FormSection>
			</>
		),
	},
} satisfies Meta<typeof FormPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NewBot: Story = {};

export const Submit: Story = {
	args: { onSubmit: fn(), onClose: fn() },
	render: (args) => (
		<FormPanel
			{...args}
			footer={
				<>
					<Button type="button" variant="outline" onClick={args.onClose}>
						{BOT_FORM.cancel}
					</Button>
					<Button type="submit">{BOT_FORM.create}</Button>
				</>
			}
		/>
	),
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.type(
			canvas.getByRole("textbox", { name: "Name" }),
			"Atlas"
		);
		await userEvent.keyboard("{Enter}");
		await expect(args.onSubmit).toHaveBeenCalledTimes(1);
		await expect(args.onClose).not.toHaveBeenCalled();
	},
};

export const KaizenNewBot: Story = {
	render: (args) => (
		<div data-crop="form-panel" className="flex min-h-0 flex-1">
			<FormPanel {...args} />
		</div>
	),
};

export const KaizenFooterNote: Story = {
	render: (args) => (
		<div data-crop="footer-note" className="flex w-[440px]">
			<FormPanel
				{...args}
				note={
					<>
						<CircleAlertIcon
							aria-hidden
							className="size-3.5 shrink-0 text-warning"
						/>
						<span className="text-label text-warning-text">
							Changes apply to future runs
						</span>
					</>
				}
				footer={
					<>
						<Button type="button" variant="outline" onClick={args.onClose}>
							{BOT_FORM.cancel}
						</Button>
						<Button type="submit">Save changes</Button>
					</>
				}
			/>
		</div>
	),
};

/** Paper C6: a more-actions button sits before the close */
export const KaizenHeaderActions: Story = {
	render: (args) => (
		<div data-crop="header-actions" className="flex w-[440px]">
			<FormPanel
				{...args}
				title="Manage Linear"
				subtitle="Update this connection, test it, or delete it."
				actions={
					<IconButton
						type="button"
						variant="ghost"
						size="icon-sm"
						label="Connection actions"
						tooltipSide="bottom"
						icon={<EllipsisIcon size={16} className="size-4" />}
						className="text-muted-foreground"
					/>
				}
				footer={
					<>
						<Button type="button" variant="outline" onClick={args.onClose}>
							{BOT_FORM.cancel}
						</Button>
						<Button type="submit">Save changes</Button>
					</>
				}
			>
				<FormSection title="Details">
					<Field label="Connection name">
						{(id) => <Input id={id} defaultValue="Linear" />}
					</Field>
				</FormSection>
			</FormPanel>
		</div>
	),
	play: async ({ canvasElement }) => {
		const header = canvasElement.querySelector<HTMLElement>(
			'[data-slot="panel-header"]'
		)!;
		const buttons = within(header).getAllByRole("button");
		await expect(
			buttons.map((button) => button.getAttribute("aria-label"))
		).toEqual(["Connection actions", BOT_FORM.close]);
		// The actions and the close sit together, 4px apart
		const group = header.lastElementChild as HTMLElement;
		await expect(buttons.every((button) => group.contains(button))).toBe(true);
		await expect(getComputedStyle(group).columnGap).toBe("4px");
	},
};
