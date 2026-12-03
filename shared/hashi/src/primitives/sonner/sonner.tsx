import {
	CircleCheck,
	Info,
	LoaderCircle,
	CircleX,
	TriangleAlert,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
	const { theme = "system" } = useTheme();

	return (
		<Sonner
			theme={theme as ToasterProps["theme"]}
			className="toaster group"
			icons={{
				success: <CircleCheck className="size-4" />,
				info: <Info className="size-4" />,
				warning: <TriangleAlert className="size-4" />,
				error: <CircleX className="size-4" />,
				loading: <LoaderCircle className="size-4 animate-spin" />,
			}}
			style={
				{
					"--normal-bg": "var(--toast-bg)",
					"--normal-text": "var(--toast-foreground)",
					"--normal-border": "var(--toast-border)",
					"--border-radius": "var(--radius)",
				} as React.CSSProperties
			}
			toastOptions={{
				classNames: {
					toast: "cn-toast",
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };
