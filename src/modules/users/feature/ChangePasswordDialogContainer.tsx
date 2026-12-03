import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useChangePassword } from "../business-logic/use-change-password";
import {
	changePasswordFormSchema,
	type ChangePasswordFormValues,
} from "../domain/change-password-form-schema";
import { ChangePasswordDialog } from "../ui/ChangePasswordDialog";

type Props = {
	accountId: string;
	onClose: () => void;
};

/** Mounts while the dialog is open, so each opening starts from empty fields. */
export function ChangePasswordDialogContainer({ accountId, onClose }: Props) {
	const form = useForm<ChangePasswordFormValues>({
		resolver: zodResolver(changePasswordFormSchema),
		defaultValues: { oldPassword: "", password: "", passwordConfirmation: "" },
	});
	const { changePasswordAsync, isPending } = useChangePassword();
	const [error, setError] = useState<string | null>(null);

	const submit = form.handleSubmit(async ({ oldPassword, password }) => {
		setError(null);
		try {
			await changePasswordAsync({ accountId, oldPassword, password });
		} catch (error) {
			setError(
				error instanceof Error && error.message
					? error.message
					: "Could not change your password. Try again."
			);
			return;
		}
		toast.success("Password changed");
		onClose();
	});

	return (
		<ChangePasswordDialog
			form={form}
			pending={isPending}
			error={error}
			onSubmit={(event) => void submit(event)}
			onClose={onClose}
		/>
	);
}
