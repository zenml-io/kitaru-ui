import { DeviceVerificationFormContainer } from "@/modules/device-verification/feature/DeviceVerificationFormContainer";
import {
	SUCCESS_REDIRECT_SECONDS,
	startDeviceVerificationSuccessCountdown,
	type CountdownTimer,
} from "@/modules/device-verification/util/login-countdown";
import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDevice } from "../business-logic/use-device";
import { DeviceAuthorizeCard } from "../ui/DeviceAuthorizeCard";
import { DeviceAuthorizedState } from "../ui/DeviceAuthorizedState";

type DeviceVerificationFlowProps = {
	deviceId: string;
	userCode: string;
};

type Step = "authorize" | "success";

export function DeviceVerificationFlow({
	deviceId,
	userCode,
}: DeviceVerificationFlowProps) {
	const router = useRouter();
	const [step, setStep] = useState<Step>("authorize");
	const [countdown, setCountdown] = useState(SUCCESS_REDIRECT_SECONDS);
	const timerRef = useRef<CountdownTimer | null>(null);

	const { deviceData: device } = useDevice(deviceId, userCode);

	const goHome = useCallback(() => {
		if (timerRef.current) {
			clearInterval(timerRef.current);
			timerRef.current = null;
		}

		router.navigate({ to: "/" });
	}, [router]);

	useEffect(() => {
		if (step !== "success") {
			return;
		}

		timerRef.current = startDeviceVerificationSuccessCountdown({
			onTick: setCountdown,
			onComplete: goHome,
			totalSeconds: SUCCESS_REDIRECT_SECONDS,
		});

		return () => {
			if (timerRef.current) {
				clearInterval(timerRef.current);
				timerRef.current = null;
			}
		};
	}, [goHome, step]);

	function handleVerified() {
		setCountdown(SUCCESS_REDIRECT_SECONDS);
		setStep("success");
	}

	return step === "authorize" ? (
		<DeviceAuthorizeCard
			hostname={device.hostname}
			ipAddress={device.ip_address}
			os={device.os}
		>
			<DeviceVerificationFormContainer
				deviceId={deviceId}
				onVerified={handleVerified}
				userCode={userCode}
			/>
		</DeviceAuthorizeCard>
	) : (
		<DeviceAuthorizedState countdown={countdown} onContinue={goHome} />
	);
}
