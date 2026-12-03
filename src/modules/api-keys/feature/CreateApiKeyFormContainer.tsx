import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "../business-logic/get-error-message";
import {
	apiKeyFormSchema,
	type ApiKeyFormValues,
} from "../domain/api-key-form-schema";
import { CreateApiKeyForm } from "../ui/CreateApiKeyForm";

type CreateApiKeyFormContainerProps = {
	onCreate: (values: ApiKeyFormValues) => Promise<unknown>;
	onCancel: () => void;
};

export function CreateApiKeyFormContainer({
	onCreate,
	onCancel,
}: CreateApiKeyFormContainerProps) {
	const form = useForm<ApiKeyFormValues>({
		resolver: zodResolver(apiKeyFormSchema),
		defaultValues: { name: "" },
	});
	const [error, setError] = useState<string | null>(null);

	const submit = form.handleSubmit(async (values) => {
		setError(null);
		try {
			await onCreate(values);
		} catch (cause) {
			setError(getErrorMessage(cause, "Could not create API key. Try again."));
		}
	});

	return (
		<CreateApiKeyForm
			form={form}
			error={error}
			onSubmit={(event) => void submit(event)}
			onCancel={onCancel}
		/>
	);
}
