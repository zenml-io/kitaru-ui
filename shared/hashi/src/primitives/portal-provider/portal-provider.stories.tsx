import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../button/button";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { PortalProvider } from "./portal-provider";

const meta: Meta<typeof PortalProvider> = {
	title: "Primitives/PortalProvider",
	component: PortalProvider,
	parameters: {
		docs: {
			description: {
				component:
					"Scopes Hashi overlay portals to a host-owned container. Omit it to retain Base UI's body portal default. The nearest nested provider wins; an individual overlay can override it with its `container` prop.",
			},
		},
	},
};

export default meta;
type Story = StoryObj<typeof PortalProvider>;

function ScopedPopover() {
	const portalTarget = React.useRef<HTMLDivElement>(null);

	return (
		<div className="flex min-h-64 flex-col gap-4 rounded-md border p-4">
			<p className="text-sm text-muted-foreground">
				The popup below remains inside the marked portal scope, so it inherits
				the same product boundary as this composition.
			</p>
			<div
				ref={portalTarget}
				data-slot="portal-provider-example-target"
				className="min-h-32 rounded-md border border-dashed border-primary/30 p-3"
			>
				<PortalProvider container={portalTarget}>
					<Popover>
						<PopoverTrigger render={<Button variant="outline" />}>
							Show scoped details
						</PopoverTrigger>
						<PopoverContent aria-label="Scoped portal details">
							<p className="text-sm">
								This content is portalled to the dashed scope rather than the
								page body.
							</p>
						</PopoverContent>
					</Popover>
				</PortalProvider>
			</div>
		</div>
	);
}

export const Default: Story = {
	render: () => <ScopedPopover />,
};
