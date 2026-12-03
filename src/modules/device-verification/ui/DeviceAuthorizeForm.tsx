import { useId, type FormEventHandler } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { ArrowRight } from "lucide-react";
import { Spinner } from "@zenml/hashi/components/Spinner";
import { Button } from "@zenml/hashi/primitives/button";
import { Checkbox } from "@zenml/hashi/primitives/checkbox";
import { Label } from "@zenml/hashi/primitives/label";
import type { VerificationForm } from "../domain/device-verification-form-schema";

type Props = {
	form: UseFormReturn<VerificationForm>;
	pending: boolean;
	onSubmit: FormEventHandler<HTMLFormElement>;
};

export function DeviceAuthorizeForm({ form, pending, onSubmit }: Props) {
	const id = useId();
	const noteId = `${id}-note`;
	return (
		<form onSubmit={onSubmit} className="flex flex-col gap-5">
			<div className="flex items-start gap-2">
				<Controller
					name="trustDevice"
					control={form.control}
					render={({ field: { value, onChange, ref, ...field } }) => (
						<Checkbox
							{...field}
							id={id}
							inputRef={ref}
							checked={value}
							onCheckedChange={onChange}
							disabled={pending}
							aria-describedby={noteId}
						/>
					)}
				/>
				<div className="space-y-1">
					<Label htmlFor={id} className="font-medium">
						Trust this device
					</Label>
					<p id={noteId} className="text-sm text-muted-foreground">
						We won&apos;t ask you again soon on this device.
					</p>
				</div>
			</div>
			<Button
				type="submit"
				size="lg"
				disabled={pending}
				aria-busy={pending}
				className="w-full"
			>
				{pending && <Spinner size={12} />}
				Authorize device
				<ArrowRight className="size-4" />
			</Button>
		</form>
	);
}
