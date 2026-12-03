import type { FormEventHandler } from "react";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { X } from "lucide-react";
import { Field } from "@zenml/hashi/components/Field";
import { Button } from "@zenml/hashi/primitives/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@zenml/hashi/primitives/dialog";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import { Input } from "@zenml/hashi/primitives/input";
import type { ChangePasswordFormValues } from "../domain/change-password-form-schema";

const formId = "change-password-form";

type Props = {
	form: UseFormReturn<ChangePasswordFormValues>;
	pending: boolean;
	/** The server's error from the last submit */
	error: string | null;
	onSubmit: FormEventHandler<HTMLFormElement>;
	onClose: () => void;
};

/** The prototype's FormDialog: a title row with Close, the fields, and a footer band. */
export function ChangePasswordDialog({
	form,
	pending,
	error,
	onSubmit,
	onClose,
}: Props) {
	const { register, control } = form;
	// Subscribed here: the form object never changes, so a compiled render would miss new errors.
	const formState = useFormState({ control });
	return (
		<Dialog
			open
			onOpenChange={(open) => {
				if (!open && !pending) onClose();
			}}
		>
			<DialogContent
				showCloseButton={false}
				className="flex w-[calc(100%-2rem)] max-w-120 flex-col gap-0 overflow-hidden rounded-xl bg-card p-0 sm:max-w-120"
			>
				<div className="flex h-14 shrink-0 items-center gap-2 pr-3 pl-5">
					<DialogTitle className="flex-1 text-title font-medium text-foreground">
						Change password
					</DialogTitle>
					<IconButton
						type="button"
						icon={<X aria-hidden className="size-3.5" />}
						label="Close"
						disabled={pending}
						onClick={onClose}
					/>
				</div>
				<DialogDescription className="sr-only">
					Enter your current password, then the new one twice.
				</DialogDescription>
				<form
					id={formId}
					onSubmit={onSubmit}
					className="flex min-h-0 flex-col gap-4.5 overflow-y-auto px-5 pt-1 pb-5"
				>
					<Field
						label="Current password"
						error={formState.errors.oldPassword?.message}
					>
						{(id, control) => (
							<Input
								id={id}
								{...control}
								{...register("oldPassword")}
								type="password"
								autoComplete="current-password"
								autoFocus
								disabled={pending}
							/>
						)}
					</Field>
					<Field
						label="New password"
						error={formState.errors.password?.message}
					>
						{(id, control) => (
							<Input
								id={id}
								{...control}
								{...register("password")}
								type="password"
								autoComplete="new-password"
								disabled={pending}
							/>
						)}
					</Field>
					<Field
						label="Confirm new password"
						error={formState.errors.passwordConfirmation?.message}
					>
						{(id, control) => (
							<Input
								id={id}
								{...control}
								{...register("passwordConfirmation")}
								type="password"
								autoComplete="new-password"
								disabled={pending}
							/>
						)}
					</Field>
					{error && (
						<p role="alert" className="text-label text-destructive-text">
							{error}
						</p>
					)}
				</form>
				<div className="flex h-15 shrink-0 items-center justify-end gap-2 border-t border-muted bg-footer px-5">
					<Button
						type="button"
						variant="outline"
						disabled={pending}
						onClick={onClose}
					>
						Cancel
					</Button>
					<Button type="submit" form={formId} disabled={pending}>
						Change password
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
