import path from "node:path";
import type { StorybookConfig } from "@storybook/react-vite";

// The table review Storybook (`pnpm tables`): every product's tables from
// their real components, titled `Table review/<Product>/<Table>`. Stories sit
// beside their table as `<Table>.review.stories.tsx`.
const config: StorybookConfig = {
	stories: [
		"../../../shared/kitaru/src/**/*.review.stories.tsx",
		"../../../shared/zenml/src/**/*.review.stories.tsx",
		"../../../shared/kaizen/src/**/*.review.stories.tsx",
		"../../zenml-pro-ui/src/**/*.review.stories.tsx",
		"../src/**/*.review.stories.tsx",
		"../../zenml-ui/src/**/*.review.stories.tsx",
		"../../../shared/hashi/src/components/DataTable/DataTable.stories.tsx",
		"../../../shared/hashi/src/components/Timestamp/Timestamp.stories.tsx",
	],
	addons: [],
	framework: {
		name: "@storybook/react-vite",
		options: {
			builder: {
				viteConfigPath: path.resolve(import.meta.dirname, "vite.config.ts"),
			},
		},
	},
};
export default config;
