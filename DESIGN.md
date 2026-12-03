> Kitaru screens follow the unified rules in [`shared/hashi/DESIGN.md`](../../shared/hashi/DESIGN.md) (palette, charts, type, motion, panels). Where this file disagrees, that one wins.

## Icons

- MUST use `lucide-react` for ALL icons — never use heroicons, react-icons, or any other icon package
- MUST import icons as React components: `import { Search, Check } from "lucide-react"`
- NEVER use inline `<svg>` for standard icons — always use the lucide-react component
- Size icons via className: `<Search className="w-4 h-4" />`
- Only exception for inline SVG: custom illustrations, animated graphics, or the product logo

## Colors

- ALL color values MUST use oklch() format — never hex, rgb, or hsl
- This applies to CSS variables, inline values, and any new tokens
- Design tokens live in Hashi, `shared/hashi/src/styles/globals.css`, scoped by `[data-app="kaizen"]`, which `index.html` sets on `<html>`
- When adding a new color, convert it to oklch first
- Use existing theme tokens (e.g., `text-foreground`, `bg-card`) before introducing new values

## Component Rules

- MUST build on `@zenml/hashi` primitives and components — never rebuild primitives
- MUST add `aria-label` to icon-only buttons
- NEVER mix component primitive systems in the same surface
- NEVER rebuild keyboard or focus behavior by hand

## Accessibility

- All interactive elements must be keyboard accessible
- WCAG AA minimum: 4.5:1 contrast for body text, 3:1 for large text and UI components
- Never use color alone to convey information — pair with icons or text
- Every image needs `alt` text; decorative images get `alt=""`
- Use semantic HTML elements (`nav`, `main`, `section`, `button`) — not divs with click handlers
- MUST use `AlertDialog` for destructive/irreversible actions

## Responsiveness

- Mobile-first: base styles for mobile, `min-width` queries to layer complexity
- NEVER use `h-screen` — use `h-dvh` instead
- MUST respect `safe-area-inset` for fixed/sticky elements
- Use `clamp()` for fluid spacing and font sizes where appropriate
- Touch targets must be at least 44x44px on touch devices

## Design Quality

- NEVER use gradients unless explicitly requested
- NEVER use glow effects as primary affordances
- NEVER use purple or multicolor gradients
- Floating cards and popovers use a border, no shadow
- One accent per view, except charts, which follow the chart layers in the Hashi DESIGN.md
- Use existing theme/Tailwind color tokens before introducing new hex values
- `tabular-nums` for all numeric data displays
- `text-balance` for headings, `text-pretty` for body text
- Use `truncate` or `line-clamp` for dense UI

## Animation

- Every state change animates with the Hashi motion vocabulary; values and imports are in [`shared/hashi/MOTION.md`](../../shared/hashi/MOTION.md)
- Prefer compositor props (`transform`, `opacity`); height folds and panel edge glides use the Hashi primitives
- No sliding on navigation; a morph is a one-shot FLIP from the press that caused it
- MUST respect `prefers-reduced-motion`

## Resizable Panels

- Use Hashi `DetailPanelLayout` for detail panels and `PanelResizeHandle` for existing drag edges
- Conditionally render panel content only when open to avoid layout of hidden elements
- Follow the shared [screen conventions](../../shared/kitaru/docs/coding-standards/screens.md) for header toggles, natural-height list scrolling, cursor footers and themed popup destinations

## Tooltips

- `TooltipProvider` wraps the entire app in `src/modules/root/feature/RootProviders.tsx` — do not add additional providers
- MUST wrap every icon-only button in a `Tooltip` with a descriptive `TooltipContent`
- Use `side="bottom"` for toolbar buttons, `side="top"` for bottom-positioned actions

## Component Variants

- NEVER override Hashi component styles with inline className when a variant or size prop exists
- Use standard `variant` and `size` props: `<Button variant="outline" size="sm">` — not `className="text-[12px] gap-1.5"`
- `TabsTrigger` and `ToggleGroupItem` should use default styles — override only `data-[state=on]` or `data-[state=active]` when needed
- When multiple toggle/filter elements share a toolbar, use consistent active state styling across all of them
