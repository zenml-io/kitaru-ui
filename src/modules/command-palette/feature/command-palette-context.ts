import { createContext } from "react";
import type { useFindOrAskState } from "@zenml/hashi/components/FindOrAsk";

/** What the palette's triggers need; the palette itself gets the whole state. */
export type CommandPaletteContextValue = Pick<
	ReturnType<typeof useFindOrAskState>,
	"setOpen"
>;

export const CommandPaletteContext = createContext<
	CommandPaletteContextValue | undefined
>(undefined);
