import { useRef, useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor, within } from "storybook/test";

import { Spinner } from "@zenml/hashi/components/Spinner";
import { Button } from "@zenml/hashi/primitives/button";

import { TypedConfirmDialog } from "./TypedConfirmDialog";

const meta = {
	title: "Components/TypedConfirmDialog",
	component: TypedConfirmDialog,
	args: {
		open: false,
		onOpenChange: fn(),
		title: "Delete acme?",
		description:
			"Deletes every workspace in acme with its runs, artifacts and models. This can't be undone.",
		name: "acme",
		confirmLabel: "Delete organization",
		onConfirm: fn(),
	},
} satisfies Meta<typeof TypedConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

const OPEN_PARAMETERS = {
	docs: { story: { inline: false, iframeHeight: 320 } },
};

function Controlled({
	open: initialOpen,
	onOpenChange,
	...args
}: ComponentProps<typeof TypedConfirmDialog>) {
	const [open, setOpen] = useState(initialOpen);
	return (
		<>
			<Button type="button" variant="outline" onClick={() => setOpen(true)}>
				Delete organization
			</Button>
			<TypedConfirmDialog
				{...args}
				open={open}
				onOpenChange={(next) => {
					setOpen(next);
					onOpenChange(next);
				}}
			/>
		</>
	);
}

/** Trigger-driven. The action stays locked until the name matches. */
export const Default: Story = {
	render: (args) => <Controlled {...args} />,
};

export const Open: Story = {
	args: { open: true },
	parameters: OPEN_PARAMETERS,
	play: async ({ canvasElement }) => {
		const dialog = within(canvasElement.ownerDocument.body);
		await expect(
			await dialog.findByRole("button", { name: "Delete organization" })
		).toBeDisabled();
	},
};

export const WorkspaceName: Story = {
	args: {
		open: true,
		title: "Delete prod-eu-central?",
		description:
			"Deletes the workspace with its runs, artifacts and models. This can't be undone.",
		name: "prod-eu-central",
		confirmLabel: "Delete workspace",
	},
	parameters: OPEN_PARAMETERS,
};

export const KaizenOrg: Story = {
	args: { open: true },
	parameters: OPEN_PARAMETERS,
	play: async ({ args, canvasElement, userEvent }) => {
		const dialog = within(canvasElement.ownerDocument.body);
		const input = await dialog.findByLabelText("Type acme to confirm");
		const action = dialog.getByRole("button", { name: "Delete organization" });

		await userEvent.type(input, "acm");
		await expect(action).toBeDisabled();
		await userEvent.keyboard("{Enter}");
		await expect(args.onConfirm).not.toHaveBeenCalled();

		await userEvent.type(input, "e");
		await expect(action).toBeEnabled();
	},
};

/** A request that takes a while: confirming keeps the dialog open and locks it until the caller closes it. */
export const Pending: Story = {
	args: { open: true, pendingLabel: "Deleting…", pending: true },
	parameters: OPEN_PARAMETERS,
	play: async ({ canvasElement }) => {
		const dialog = within(canvasElement.ownerDocument.body);
		await expect(
			await dialog.findByRole("button", { name: "Deleting…" })
		).toBeDisabled();
		await expect(dialog.getByRole("button", { name: "Cancel" })).toBeDisabled();
		await expect(dialog.getByLabelText("Type acme to confirm")).toBeDisabled();
	},
};

/** An action that changes state but destroys nothing keeps the typed check with a default button. */
export const NotDestructive: Story = {
	args: {
		open: true,
		title: "Promote model version",
		description:
			"Promotes churn-daily v6 to production. The current production version moves to archived.",
		name: "CONFIRM",
		confirmLabel: "Promote",
		confirmVariant: "default",
	},
	parameters: OPEN_PARAMETERS,
	play: async ({ canvasElement }) => {
		const dialog = within(canvasElement.ownerDocument.body);
		await expect(
			await dialog.findByRole("button", { name: "Promote" })
		).toBeDisabled();
	},
};

/** A check runs before the action: the notice reports it and `locked` holds the action even once the name matches. */
export const NoticeLocked: Story = {
	args: {
		open: true,
		title: "Delete churn-daily v6?",
		description: "This can't be undone.",
		name: "DELETE",
		confirmLabel: "Delete",
		locked: true,
		notice: (
			<div className="flex items-center gap-2 text-body text-muted-foreground">
				<Spinner size={16} />
				Checking attached triggers…
			</div>
		),
	},
	parameters: OPEN_PARAMETERS,
	play: async ({ args, canvasElement, userEvent }) => {
		const dialog = within(canvasElement.ownerDocument.body);
		const input = await dialog.findByLabelText("Type DELETE to confirm");
		const action = dialog.getByRole("button", { name: "Delete" });

		await userEvent.type(input, "DELETE");
		await expect(action).toBeDisabled();
		await userEvent.keyboard("{Enter}");
		await expect(args.onConfirm).not.toHaveBeenCalled();
	},
};

function ReturnsFocus(args: ComponentProps<typeof TypedConfirmDialog>) {
	const [open, setOpen] = useState(false);
	const actions = useRef<HTMLButtonElement>(null);
	return (
		<>
			<Button ref={actions} type="button" variant="outline">
				Actions for acme
			</Button>
			{/* Stands in for a menu item, which is gone once the dialog opens */}
			<Button type="button" variant="outline" onClick={() => setOpen(true)}>
				Delete…
			</Button>
			<TypedConfirmDialog
				{...args}
				open={open}
				onOpenChange={setOpen}
				finalFocus={actions}
			/>
		</>
	);
}

/** Opened from a menu: `finalFocus` returns focus to the menu's trigger when the dialog closes. */
export const FinalFocus: Story = {
	render: (args) => <ReturnsFocus {...args} />,
	play: async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Delete…" }));
		const dialog = within(canvasElement.ownerDocument.body);
		await userEvent.click(
			await dialog.findByRole("button", { name: "Cancel" })
		);
		// Focus moves once the close transition ends
		await waitFor(() =>
			expect(
				canvas.getByRole("button", { name: "Actions for acme" })
			).toHaveFocus()
		);
	},
};
