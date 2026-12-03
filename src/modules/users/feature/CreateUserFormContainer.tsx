import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@zenml/shared-kitaru/api/utils/error-message";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
	createUserFormSchema,
	type CreateUserFormValues,
} from "../domain/create-user-form-schema";
import { InviteMemberForm } from "../ui/InviteMemberForm";

type CreateUserFormContainerProps = {
	onInvite: (values: CreateUserFormValues) => Promise<unknown>;
	onCancel: () => void;
};

export function CreateUserFormContainer({
	onInvite,
	onCancel,
}: CreateUserFormContainerProps) {
	const form = useForm<CreateUserFormValues>({
		resolver: zodResolver(createUserFormSchema),
		defaultValues: { username: "", email: "" },
	});
	const [error, setError] = useState<string | null>(null);

	const submit = form.handleSubmit(async (values) => {
		setError(null);
		try {
			await onInvite(values);
		} catch (cause) {
			setError(
				getErrorMessage(cause, "Could not invite this member. Try again.")
			);
		}
	});

	return (
		<InviteMemberForm
			form={form}
			error={error}
			onSubmit={(event) => void submit(event)}
			onCancel={onCancel}
		/>
	);
}
