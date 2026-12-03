import type { ReactNode } from "react";
import { GrainGradientBg } from "@zenml/hashi/components/GrainGradientBg";
import { KitaruLogo } from "@zenml/hashi/components/KitaruLogo";

type MeshLayoutFrameProps = {
	children: ReactNode;
	theme: "light" | "dark";
	animate: boolean;
};

export function MeshLayoutFrame({
	children,
	theme,
	animate,
}: MeshLayoutFrameProps) {
	return (
		<div className="relative flex flex-1 items-center justify-center">
			<GrainGradientBg palette="kaizen" theme={theme} animate={animate} />
			<KitaruLogo className="absolute top-6 left-6 z-10 h-7 w-auto text-foreground lg:top-12 lg:left-12" />
			<div className="flex w-full flex-col items-center px-4 py-24 sm:px-6">
				{children}
			</div>
		</div>
	);
}
