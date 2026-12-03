import { ThemeMenuRow } from "@zenml/hashi/components/ThemeMenuRow";
import { useTheme } from "next-themes";

export function ThemeSwitcherContainer() {
	const { theme, setTheme } = useTheme();
	return <ThemeMenuRow value={theme} onValueChange={setTheme} />;
}
