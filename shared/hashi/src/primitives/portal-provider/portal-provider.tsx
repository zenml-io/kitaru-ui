"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

/**
 * The full destination contract supported by Base UI portals. Passing `null`
 * is intentional and remains distinct from omitting the prop (`undefined`).
 */
type PortalContainer = React.ComponentProps<
	typeof DialogPrimitive.Portal
>["container"];

type PortalProviderProps = {
	children: React.ReactNode;
	container?: PortalContainer;
};

const PortalContainerContext = React.createContext<PortalContainer>(undefined);

/**
 * Scopes Hashi overlay portals to a destination supplied by the host
 * application. Nested providers use the nearest destination.
 */
function PortalProvider({ children, container }: PortalProviderProps) {
	return (
		<PortalContainerContext.Provider value={container}>
			{children}
		</PortalContainerContext.Provider>
	);
}

/**
 * An explicitly supplied primitive destination wins over the nearest provider.
 * `undefined` deliberately means "use the provider/default", while `null` is
 * passed through to Base UI as an explicit destination value.
 */
function usePortalContainer(container?: PortalContainer) {
	const providerContainer = React.useContext(PortalContainerContext);
	return container === undefined ? providerContainer : container;
}

export {
	PortalProvider,
	type PortalContainer,
	type PortalProviderProps,
	usePortalContainer,
};
