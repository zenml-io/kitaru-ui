import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { playwright } from "@vitest/browser-playwright";

export default defineConfig({
	plugins: [react()],
	resolve: {
		dedupe: ["react", "react-dom"],
	},
	optimizeDeps: {
		include: [
			"@base-ui/react/avatar",
			"@base-ui/react/collapsible",
			"@base-ui/react/combobox",
			"@base-ui/react/button",
			"@base-ui/react/input",
			"@base-ui/react/merge-props",
			"@base-ui/react/progress",
			"@base-ui/react/use-render",
			"class-variance-authority",
			"clsx",
			"lucide-react",
			"motion/react",
			"react",
			"react-day-picker",
			"react-dom/client",
			"tailwind-merge",
		],
	},
	test: {
		...(process.env.CI === "true" ? { maxWorkers: 2 } : {}),
		projects: [
			{
				// Component browser specs (*.browser.spec.tsx) in real Chromium.
				test: {
					name: "client",
					...(process.env.CI === "true" ? { maxWorkers: 2 } : {}),
					expect: { requireAssertions: true },
					browser: {
						enabled: true,
						fileParallelism: process.env.CI === "true",
						provider: playwright(),
						instances: [{ browser: "chromium", headless: true }],
					},
					include: ["src/**/*.browser.{test,spec}.{js,ts,jsx,tsx}"],
					exclude: ["src/lib/server/**"],
				},
			},
			{
				// Node-side tests and guards (e.g. story coverage: every component
				// must ship colocated stories — see src/storybook/story-coverage.test.ts).
				test: {
					name: "unit",
					...(process.env.CI === "true" ? { maxWorkers: 2 } : {}),
					environment: "node",
					expect: { requireAssertions: true },
					include: ["src/**/*.{test,spec}.{js,ts}"],
					exclude: ["src/**/*.browser.{test,spec}.{js,ts,jsx,tsx}"],
				},
			},
		],
	},
});
