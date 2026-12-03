import type { FormEventHandler } from "react";
import { useFormState, type UseFormReturn } from "react-hook-form";
import { Field } from "@zenml/hashi/components/Field";
import { Button } from "@zenml/hashi/primitives/button";
import { Input } from "@zenml/hashi/primitives/input";
import type { ApiKeyFormValues } from "../domain/api-key-form-schema";

type CreateApiKeyFormProps = {
	form: UseFormReturn<ApiKeyFormValues>;
	error: string | null;
	onSubmit: FormEventHandler<HTMLFormElement>;
	onCancel: () => void;
};

export function CreateApiKeyForm({
	form,
	error,
	onSubmit,
	onCancel,
}: CreateApiKeyFormProps) {
	const { register } = form;
	// Subscribed here: the compiler keeps this component from re-rendering
	// while `form` itself stays the same object.
	const { errors, isSubmitting: pending } = useFormState({
		control: form.control,
	});
	return (
		<form className="flex flex-col gap-4" onSubmit={onSubmit}>
			<Field label="Name" error={errors.name?.message}>
				{(id, control) => (
					<Input
						id={id}
						{...control}
						{...register("name")}
						placeholder="ci-production"
						autoComplete="off"
						spellCheck={false}
						autoFocus
						className="font-mono"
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
					Create API key
				</Button>
			</div>
		</form>
	);
}
