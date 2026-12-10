# UI traps

Read before building or debugging a Hashi part or a screen made from Hashi parts. Each line is a trap that typecheck, lint and Storybook miss.

## Base UI

- Dialog width: set `[--dialog-max-width:NNrem]` on `DialogContent`, as `TypedConfirmDialog` does. A bare `max-w-[NNNpx]` loses to the primitive's `sm:max-w-(--dialog-max-width)` from 640px up.
- `SelectContent` with `max-h-*` needs `alignItemWithTrigger={false}`; the default mode grows the popup to the viewport.
- A `SelectItem` with an icon wraps icon and label in one `flex items-center gap-2` span, and the trigger renders the same lockup through `SelectValue`'s children function (`<SelectValue>{(value) => …}</SelectValue>`, as `ArtifactVisualizationPicker` does); a bare `SelectValue` drops the icon.
- A trigger whose `render` is a `span` needs `nativeButton={false}`. Label dialog fields with `useId` and `htmlFor`, not only `aria-label`. Only a browser smoke test catches either.
- Hover menus and popovers use `openOnHover` with a short `delay` on the trigger, never hand-rolled mouseenter and mouseleave.
- A draggable grip calls `el.focus()` in its pointerdown handler, as `TimelineMarker` does; `preventDefault` there suppresses focus and the arrow keys stop working.

## Tailwind and CSS

- Classes in the DOM that compute to nothing: every top-level dir under `src/` that holds class strings needs an `@source` line in `src/styles/globals.css`, and a token utility exists only if its color is defined in `@theme`. Check a new token class in the built CSS.
- A `[data-app="x"] [data-slot=…]` override (0,3,0) loses to the `html:not(.dark) [data-slot=…]` baseline (0,3,1); double the attribute (`[data-app="x"][data-app]`).
- `truncate` on an `inline-flex` element such as a `Badge` clips without an ellipsis. Cap the width, put `<span className="truncate">` inside (as `LockedResourceTag` does) and give the full label a `Tooltip`.
- A `Badge`'s corner is its `radius` prop (`"sm"`; default `"full"`), not `shape`.
- A vertical `Separator` is `self-stretch`; in a taller flex line center it with `my-auto` (`self-center` loses).

## Layout

- Full-screen editor route roots are `flex min-h-0 flex-1 flex-col`, not `h-full`; cards inside flex scrollers take `h-fit`.
- Read-only views get a read-only twin beside the editor instead of a `readOnly` prop threaded through every cell. Recheck each glyph carried over; a rotated Plus reads as remove.

## Verifying in a browser

- Measure contrast, never guess: paint the color on a 1x1 canvas and read it back (oklch breaks regex parsers), un-premultiply, composite translucent ancestors, and switch dark mode through the app's theme setting rather than `classList.add("dark")`. Out-of-gamut oklch clamps to a duller color, so check the gamut too.
- Screenshots come from the final build with dev overlays hidden and transitions settled. Load `about:blank` before each capture; a same-URL `goto` can keep SPA state.
- Judge shader backgrounds (`GrainGradientBg`) in real Chrome: headless Chromium flattens them, and a cold dev server mounts the canvas only on the second load. Settle about 2.5 s with reduced motion before capturing.
- Playwright `innerText` applies `text-transform`; match uppercase-styled labels case-insensitively.
