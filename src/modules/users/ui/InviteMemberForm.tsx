import type { FormEventHandler } from "react";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Field } from "@zenml/hashi/components/Field";
import { Button } from "@zenml/hashi/primitives/button";
import { Input } from "@zenml/hashi/primitives/input";
import type { CreateUserFormValues } from "../domain/create-user-form-schema";

type InviteMemberFormProps = {
	form: UseFormReturn<CreateUserFormValues>;
	error: string | null;
	onSubmit: FormEventHandler<HTMLFormElement>;
	onCancel: () => void;
};

export function InviteMemberForm({
	form,
	error,
	onSubmit,
	onCancel,
}: InviteMemberFormProps) {
	const { register } = form;
	// Subscribed here: the compiler keeps this component from re-rendering
	// while `form` itself stays the same object.
	const { errors, isSubmitting: pending } = useFormState({
		control: form.control,
	});
	return (
		<form className="flex flex-col gap-4" onSubmit={onSubmit}>
			<Field label="Username" error={errors.username?.message}>
				{(id, control) => (
					<Input
						id={id}
						{...control}
						{...register("username")}
						placeholder="john"
						autoComplete="off"
						autoFocus
						disabled={pending}
					/>
				)}
			</Field>
			<Field label="Email (optional)" error={errors.email?.message}>
				{(id, control) => (
					<Input
						id={id}
						{...control}
						{...register("email")}
						placeholder="john@example.com"
						autoComplete="off"
						disabled={pending}
					/>
				)}
			</Field>
			{error && (
				<p role="alert" className="text-label text-destructive-text">
					{error}
				</p>
			)}
			<div className="flex justify-end gap-2">
				<Button type="button" variant="outline" onClick={onCancel}>
					Cancel
				</Button>
				<Button type="submit" disabled={pending}>
					Invite
				</Button>
			</div>
		</form>
	);
}
