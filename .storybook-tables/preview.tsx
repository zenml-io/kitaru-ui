import React, { useEffect, useState } from "react";
import type { Decorator, Preview } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@zenml/hashi/primitives/tooltip";
import "./review.css";

/**
 * Each product's theme scope, read from the story title
 * (`Table review/<Product>/…`). Every host mounts the Kaizen theme on <html>
 * today (kitaru-ui and zenml-ui index.html, Pro's root layout); a product that
 * moves to its own scope changes here. Hashi's own stories keep Kaizen too.
 */
const PRODUCT_SCOPE: Record<string, string> = {
	Kitaru: "kaizen",
	ZenML: "kaizen",
	Pro: "kaizen",
	Kaizen: "kaizen",
};

function ProductFrame({
	scope,
	dark,
	children,
}: {
	scope: string;
	dark: boolean;
	children: React.ReactNode;
}) {
	useEffect(() => {
		const root = document.documentElement;
		root.setAttribute("data-app", scope);
		root.classList.toggle("dark", dark);
	}, [scope, dark]);
	const [client] = useState(
		() => new QueryClient({ defaultOptions: { queries: { retry: false } } })
	);
	return (
		<QueryClientProvider client={client}>
			<TooltipProvider>{children}</TooltipProvider>
		</QueryClientProvider>
	);
}

const withProduct: Decorator = (Story, context) => {
	const product = context.title.split("/")[1] ?? "";
	return (
		<ProductFrame
			scope={PRODUCT_SCOPE[product] ?? "kaizen"}
			dark={context.globals.mode === "dark"}
		>
			<Story />
		</ProductFrame>
	);
};

const preview: Preview = {
	globalTypes: {
		mode: {
			description: "Color mode",
			toolbar: {
				title: "Mode",
				icon: "circlehollow",
				items: [
					{ value: "light", title: "Light", icon: "sun" },
					{ value: "dark", title: "Dark", icon: "moon" },
				],
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: { mode: "light" },
	decorators: [withProduct],
	parameters: {
		layout: "padded",
		backgrounds: { disable: true },
	},
};

export default preview;
