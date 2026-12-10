import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const mocks = path.resolve(import.meta.dirname, "mocks");

// The table review Storybook's own Vite config, so it renders tables from
// every package without kitaru-ui's router and compiler plugins. Each file
// resolves `@/` through its own package's tsconfig; Next's modules are stubbed
// for ZenML Pro.
export default defineConfig({
	plugins: [react(), tailwindcss()],
	// Pro reads Next's env at module load
	define: { "process.env": {} },
	resolve: {
		tsconfigPaths: true,
		// One copy of each context, whichever package imports it
		dedupe: ["react", "react-dom", "@tanstack/react-query"],
		alias: {
			"next/link": path.join(mocks, "next-link.tsx"),
			"next/navigation": path.join(mocks, "next-navigation.ts"),
		},
	},
});
