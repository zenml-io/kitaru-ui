import { useVerifyDevice } from "@/modules/device-verification/business-logic/use-verify-device";
import {
	verificationFormSchema,
	type VerificationForm,
} from "@/modules/device-verification/domain/device-verification-form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { DeviceAuthorizeForm } from "../ui/DeviceAuthorizeForm";

type DeviceVerificationFormContainerProps = {
	deviceId: string;
	userCode: string;
	onVerified: () => void;
};

export function DeviceVerificationFormContainer({
	deviceId,
	userCode,
	onVerified,
}: DeviceVerificationFormContainerProps) {
	const form = useForm<VerificationForm>({
		resolver: zodResolver(verificationFormSchema),
		defaultValues: { trustDevice: false },
	});

	const { verifyDevice, isPending } = useVerifyDevice({
		onSuccess: onVerified,
		onError: (error) => {
			toast.error(
				error.message || "Couldn't authorize this device. Try again."
			);
		},
	});

	const submit = form.handleSubmit(({ trustDevice }) => {
		verifyDevice({
			deviceId,
			payload: { user_code: userCode, trusted: trustDevice },
		});
	});

	return (
		<DeviceAuthorizeForm
			form={form}
			pending={isPending}
			onSubmit={(event) => void submit(event)}
		/>
	);
}
