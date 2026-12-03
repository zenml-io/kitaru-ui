import {
	loginSchema,
	type LoginPayload,
} from "@/modules/session/domain/login-schema";
import { Spinner } from "@zenml/hashi/components/Spinner";
import { Button } from "@zenml/hashi/primitives/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@zenml/shared-kitaru/ui/field";
import { Input } from "@zenml/hashi/primitives/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearch } from "@tanstack/react-router";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useLoginUser } from "../business-logic/use-login-user";

export function LoginFormContainer() {
	const { next } = useSearch({ from: "/(public)/_mesh/login" });
	const router = useRouter();
	const form = useForm<LoginPayload>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			username: "",
			password: "",
		},
	});

	const { mutate, isPending: isMutationPending } = useLoginUser({
		onSuccess: async () => {
			router.navigate({ to: next ?? "/agents" });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	const isSigningIn = form.formState.isSubmitting || isMutationPending;

	function onSubmit(data: LoginPayload) {
		mutate(data);
	}

	return (
		<form id="form-rhf-demo" onSubmit={form.handleSubmit(onSubmit)}>
			<FieldGroup className="gap-4">
				<Controller
					name="username"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field data-invalid={fieldState.invalid}>
							<FieldLabel htmlFor="username">Username</FieldLabel>
							<Input
								{...field}
								id="username"
								autoFocus
								placeholder="you@company.com"
								aria-invalid={fieldState.invalid}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.preventDefault();
										form.setFocus("password");
									}
								}}
							/>
							{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
						</Field>
					)}
				/>
				<Controller
					name="password"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field data-invalid={fieldState.invalid}>
							<FieldLabel htmlFor="password">Password</FieldLabel>
							<Input
								{...field}
								id="password"
								type="password"
								placeholder="Enter your password"
								aria-invalid={fieldState.invalid}
							/>
							{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
						</Field>
					)}
				/>
				<Button
					disabled={isSigningIn}
					aria-busy={isSigningIn || undefined}
					type="submit"
					className="gap-2"
				>
					{isSigningIn && <Spinner size={16} />}
					Sign in
				</Button>
			</FieldGroup>
		</form>
	);
}
