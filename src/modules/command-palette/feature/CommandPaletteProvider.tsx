import { useMemo, type ReactNode } from "react";
import { useFindOrAskState } from "@zenml/hashi/components/FindOrAsk";
import { CommandPaletteContainer } from "./CommandPaletteContainer";
import { CommandPaletteContext } from "./command-palette-context";

/** Holds the palette's state (and its ⌘K / Ctrl+K shortcut) for the whole app. */
export function CommandPaletteProvider({ children }: { children: ReactNode }) {
	const state = useFindOrAskState();
	const { setOpen } = state;
	const value = useMemo(() => ({ setOpen }), [setOpen]);

	return (
		<CommandPaletteContext.Provider value={value}>
			{children}
			<CommandPaletteContainer state={state} />
		</CommandPaletteContext.Provider>
	);
}
