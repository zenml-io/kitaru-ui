# Design rules: Kaizen theme

What to draw and build under `[data-app="kaizen"]`, including the ZenML and Kitaru screens that live inside Kaizen. How tokens are declared and kept zero-diff for other brands is in `CONTRIBUTING.md`; every motion value and import is in `MOTION.md`. Both standalone apps (`apps/kitaru-ui`, `apps/zenml-pro-ui`) run on this theme.

## Sources of truth

| What                                                                | Where                                                                                                                                  |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Kaizen kit and screens                                              | Paper "Kaizen MVP" (`01M48MASXQ49CN3YTC31DP2950`). The 9.S\* kit artboards win over older pages; skip anything on a Superseded page.   |
| Kitaru screens inside Kaizen                                        | Paper "Kaizen · Kitaru" (`01M59HCP2KJA1TVRRX9C09AQZJ`). Use the "…L" (ZenML layout) artboards; `backend-only` artboards are not built. |
| Chart colors                                                        | Paper "Kaizen · Kitaru", page 13 "Chart colors", artboard K11.                                                                         |
| Palette origin                                                      | Paper "Kaizen — Two Views" (`01M2QRM42H4ZW23RKNS6NR9FPB`), node DGU-0.                                                                 |
| Rebrand ramps                                                       | Figma `kSYMjdkwVZ7zvee8anxKz2` (nodes 4461:16928, 4461:17090), shipped as `--zen-<hue>-50…900` in `src/styles/zenml-palettes.css`.     |
| Complex widgets (pipeline DAG, log viewer, artifact visualizations) | The existing monorepo component. Port its behavior and library, restyle with Kaizen tokens only.                                       |
| References                                                          | Mobbin MCP, designeer.xyz, affectui.com. Borrow structure and motion, keep the Kaizen skin.                                            |

When Kitaru or ZenML Pro conventions clash with Kaizen's, Kaizen wins: sentence case, "Invite", sage action buttons, Kaizen sign-in.

## Principles

- **Minimal surface, full drill-down.** The default view carries the headline and the one decision. Everything the agent did stays one layer down: steps, tool calls, diffs, logs, screenshots. Move detail down a layer instead of deleting it.
- **One picture, no restating.** A visual replaces words; it never repeats what the headline, a status pill or a nearby element already shows. Collapsed rows show status plus one outcome, not counts, authors or timestamps.
- **Hashi first.** Map every piece to a Hashi part before writing markup. If none fits, add the part to Hashi with a story, then use it. No raw `<input>`, `<button>` or `<table>` in app code.
- **Parity.** A redraw of an existing ZenML or Kitaru surface carries every field and state the live component and its API have.

## Color

Use tokens, never hex in app code. The palette is warm stone and sage:

| Role                                                                | Token                          | Value                 |
| ------------------------------------------------------------------- | ------------------------------ | --------------------- |
| Ground                                                              | `background`                   | #F6F3EE               |
| Surface                                                             | `card`                         | #FFFFFF               |
| Ink                                                                 | `foreground`                   | #413D37               |
| Muted text (AA)                                                     | `muted-foreground-text`        | #6E6055               |
| Line                                                                | `border`                       | #E9E4DC               |
| Primary (actions, selection, tabs, focus, links, running, progress) | `primary`                      | #5D7545               |
| Success (done, healthy, completed)                                  | `success` / `success-text`     | #308639 / #157123     |
| Warning                                                             | `warning` / `warning-bar`      | #B07A1F / #D9B577     |
| Error                                                               | `destructive`                  | #A33A3C               |
| Kitaru product tint                                                 | (workspace tile, Kitaru focus) | #E28C46, text #995000 |

- Success is never sage. Pick by meaning: done means success, in progress or interactive means sage.
- The rebrand ramps are add-only, for new badges, tags and small accents. They never replace a Kaizen color, and they don't go into charts.
- Never use color alone to carry meaning; pair it with an icon or text.

### Status

One mapping for ZenML runs, Kitaru sessions, jobs, workers and bots. Use Hashi `StatusDot`, `getStatusDotClass` and `getStatusBadgeVariant` (`lib/state-styles.ts`); never pick a status color by hand.

| Status                                     | Dot                               | Badge variant             |
| ------------------------------------------ | --------------------------------- | ------------------------- |
| Completed, active, healthy, pass           | `success`                         | `success`                 |
| Running, retrying                          | `status-running` (sage in Kaizen) | neutral pill with the dot |
| Queued, initializing, provisioning         | `accent-teal` (#006174 in Kaizen) | `teal`                    |
| Failed, error                              | `destructive`                     | `destructive`             |
| Cached, canceled, stopped, skipped, paused | `muted-foreground`                | `neutral`                 |

Running is sage, the same as the bot's working ring and progress bars; amber stays for warnings. A status pill only turns red for failures; every other pill is neutral with its colored dot.

### Kitaru node and span kinds

| Kind             | Icon (Lucide)      | Tile                                           |
| ---------------- | ------------------ | ---------------------------------------------- |
| LLM              | `MessageSquareDot` | `primary-muted` ground, `primary-text` icon    |
| Tool             | `Wrench`           | `primary-muted` ground, `primary-text` icon    |
| User             | `User`             | 1px `border`, `keycap` icon                    |
| Agent            | `MessageCircle`    | 1px `border`, `keycap` icon                    |
| Any failing node | same icon          | `destructive-muted` ground, `destructive` icon |

Tiles are 20px with radius 4 and a 12px icon. Kitaru's orange `primary` for LLM spans and blue `info` for checkpoints don't carry over; Kitaru's retired checkpoint, flow and wait spans have no Kaizen tile.

### Dark

Dark keeps the brand accents and text colors exactly; only grounds and lines change.

| Role                       | Token                                  | Value   |
| -------------------------- | -------------------------------------- | ------- |
| Ground                     | `background`                           | #1C1A17 |
| Surface, popover           | `card`, `popover`                      | #24211D |
| Subtle (sidebars, footers) | `secondary`, `footer`                  | #201E1A |
| Hover, bubble, divider     | `muted`, `accent`, `bubble`, `divider` | #2E2A25 |
| Line                       | `border`                               | #35302A |
| Field edge                 | `input`                                | #423C35 |
| Connector                  | `connector`                            | #4E483F |

Never invent lifted accents for dark. Where a brand color is too dark to read as text, use an existing lighter brand token (sage line #9DAE89, warning bar #D9B577, faint #B5ACA0); flag any AA failure instead of inventing a fix.

## Charts

One palette in five layers, all Kaizen tokens (`--chart-*`, with `--color-chart-*` utilities). Categories, meaning and failures look the same in every product; a product's color appears only where one thing is highlighted or values are ordered.

| Layer      | When                                                                                                            | Tokens                                                                                                                                   |
| ---------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Categories | Unordered series with no good or bad meaning: evaluator lines, run comparison, cohorts.                         | `chart-1…8`: sand #C49A45, palm #4E6B3E, clay #C0703F, mist #5F8A86, granite #3C4C38, light mist #9DB4B0, oat #CDBB94, dark teal #3F6B6A |
| Meaning    | Outcomes that are good, warning, neutral or bad: resolved / escalated / abandoned, completed / cached / failed. | `chart-good` #9DB487, `chart-warning` #D9B577, `chart-neutral` #DCD7CF, `chart-bad` #D08C84                                              |
| Failures   | Breakdowns where every slice is a failure ("Why sessions failed"). Largest slice darkest.                       | `chart-fail-1…4`: #A33A3C, #C9696A, #E0A3A3, #EFD1D0                                                                                     |
| Focus      | One bin, bar or series matters and the rest is context.                                                         | `chart-context` #CFC8BE, with `chart-focus` #C49A45 (Kaizen), `chart-focus-kitaru` #E28C46, `chart-focus-zenml` #5D7545                  |
| Ordered    | Bins, versions, heat: lightest to darkest, newest or largest darkest.                                           | `chart-seq-kitaru-1…5` (rebrand orange), `chart-seq-zenml-1…5` (rebrand green)                                                           |

- Use categories in order. Past 8 series, fold the rest into "Other" instead of repeating colors or adding a palette.
- A focus value label takes the focus hue's text token: `chart-focus-kitaru-text` #995000, `chart-focus-zenml-text` #42582A, ink for Kaizen. A label set on the card reads `chart-focus-<product>-label`, the same in light and #F3934F / #9AAD82 in dark; a label on a pale seq-1 chip keeps the `-text` token. Context labels stay muted.
- Single-series bars use `chart-context` unless one bar is the point, then that bar takes the focus color.
- No saturated blue, purple, magenta or neon in charts. ZenML Pro's hard-coded run-comparison list is replaced by `chart-1…8`.
- Choosing a chart, limits, reading basics, tooltips and motion: [CHARTS.md](./CHARTS.md).
- Legends: 10px swatch with radius 2, label in ink, value in muted text with `tabular-nums`. Lines end with a dot on the last point.

## Type

- Rethink Sans for UI, JetBrains Mono for code, ids, paths and object names. Mono carries `font-size-adjust: ex-height 0.496` so it matches the prose beside it; don't size mono per spot.
- Strict scale: 12/16 (meta, labels, column headers, table cells), 14/20 (default UI and body), 16/24 (emphasis, card titles), 20/28 (page titles), 24/32 (display). 10px only for initials and tiny durations. Never 11, 13, 15 or 18. Use the Hashi type roles (`text-label`, `text-body`, `text-title`, `text-h20`, `text-h24`, …).
- A header and its inline meta share one size and face. Activity rows (thoughts, commands, tool calls) are all 12 on a 28px row.
- Workspace and project overviews get a 12/16 weight-500 muted pre-title ("Workspace", "Project") above the 24px mono name.

## Shape and lines

- Radius: 4 for small controls, 8 for fields and cards, 12 for floating cards. Never 6.
- Floating cards and popovers use the 1px line and no shadow.
- One border per seam. A header under a toolbar has no top border; the last row above a bordered footer has no bottom border.
- Keep the markers that say what kind of content something is: table header fill and row borders, the code chip, status pills.

## Icons and controls

- Lucide only (`lucide-react`), default stroke 2 at every size. Never hand-draw or approximate an icon, in Paper or in code.
- Every icon-only button gets a Hashi `Hint` tooltip, with its shortcut as a keycap. Panel toggles never show a pressed fill; only the tooltip text flips.
- Every status icon shown without its status word names the status in a tooltip: give `StatusMark` a `label`. Skip the tooltip (`tooltip={false}`) only where a hover card on the same element already names it.
- Every pressable is a real button, link or role so it gets the pointer cursor.
- A labeled button runs one action. No create menus on "New chat".
- People: first-letter avatar, tinted per person. Bot orbs: 24px in one-line rows, 32px in two-line rows, 40px in headers.
- Destructive deletes of named objects use `TypedConfirmDialog`: the user types the name to confirm.
- Text cut by an ellipsis or clamp shows in full on hover (`TruncationHints`, mounted once per app).

## Brand marks

- Onboarding and focus screens (a centered logo above one card): the real ZenML logo from `ZenmlLogo`, in ink, 150×32.
- App rail: the sage "K" square placeholder (32px, `primary`, radius 8). Never the Ask orb, and never a made-up mark.
- Kitaru: `KitaruLogo` (the last path is the mark alone). The March `kitaru-brand/logos` files are pre-pivot; don't use them.
- Bots: the Hashi `Orb`, never redrawn.

## Layout

- Shell: rail with Kaizen sections, then the workspace tile and that workspace's product nav. The breadcrumb starts with the workspace dropdown; workspace and project dropdowns end with a link to their overview page. Rail items open the working view, not an overview.
- Expanding a rail or sidebar pushes content; nothing overlays.
- Side panels follow the 9.S4 Panel: default 440px, resizable from a 1px edge (hover: 2px sage line and grip), no width readout. Dragging past the minimum hides the panel; it comes back from an expand icon in the header, left of the title. No edge tabs or rails for collapsed states.
- Drawer and panel bodies: facts first with no header, then `DockSection` folds; "All details" is a closed fold.
- Tables are `DataTable` with real sorting (`sortValue` per column) and resizable columns.
- Option lists (menus, selects, settings nav) use `GlideHighlight`; rows never paint their own hover background.
- Settings render from one nav definition. There is no Project settings group.
- A pannable canvas (pipeline DAG) keeps the selection in view: when a panel opens or closes, it glides to center the selected node horizontally, zoom unchanged.
- Narrow page headers fold the middle breadcrumb levels behind a ⋯ button that opens a menu on hover (`PageHeader`).
- Vendor stylesheets outside a cascade layer (React Flow) beat Tailwind utilities. Style them through their CSS variables and check the computed value. Secondary canvases sit on the same subtle ground as the bots sidebar.
- Test layouts from 1024 down to 400px wide.

## Chat and bots

- The bots sidebar is a tree: per bot a 12px chevron, a 24px orb and the name; under it, one-line chats on 28px rows with a status dot. The rail's Bots item opens the last chat with this sidebar; the Bots grid is reached from the sidebar title.
- The thread reads in time order: trigger, the bot's steps, the finding as a message, then evidence.
- Bot replies use typed data blocks (table, chart, diff, finding). The bot picks one component per data shape, and each block replaces words instead of repeating them.
- The outputs dock (`OutputsDock`, `OutputsCard`) shows while a chat is working or needs the user, and starts closed on settled chats. Anything that only lives in it also shows as a line in the thread.

## Motion

Every new screen ships with motion; values and imports are in `MOTION.md`.

- Every state change animates with the house vocabulary (fold, row-in, swap, arrive, cascade, fade) and transform/opacity only.
- No sliding on navigation: no cross-page `layoutId`. A morph is a one-shot FLIP from the press that caused it.
- Arrivals animate form (grow, unfold from the mark, reveal the label), never a color flash.
- Opening a docked panel glides the content edge and fades the panel in; the main window never slides.
- No fake typewriter reveal; text appears the way the backend sends it.
- A filled logo animates through a mask over its real path, never by stroking its outline.
- Respect `prefers-reduced-motion`.

## Copy

- Write with the `zenml-voice` skill: medium product UI, audience developers, Kitaru tier for replay, traces and evaluations.
- Sentence case. Shortest version that's still clear.
- "Kaizen" is internal; never put it in customer-facing strings, role names or app names.
- ZenML stack components have key:value labels; models have tags. Don't rename one to match the other.
- Sample data uses neutral names (Acme, default), never names from someone's test org.

### Access and roles

- Org roles carry the scope: Org admin, Org manager, Org member, Org viewer, Billing admin. Workspace and project roles: Admin, Developer, Contributor, Viewer, plus custom roles.
- Levels: resources are "Can read" / "Can edit"; bots are "Can use" / "Can edit". "Owner" appears only on bots, because resources have no owner field.
- One access marker, an icon before the role: users for access through a team, shield for Org admin, corner arrow for access from the workspace. Direct access has no icon. Tables with markers carry a legend.
- Every person-like row has a subline: the email, "N people" for a team, or "Service account".
- Bot sharing lives only on the bot's Sharing tab.

## Working in Paper

- Build parts before pages: serialize the prototype's real parts (orbs, buttons, pills, chips, inputs) from the live app with `data-app="kaizen"`, compare each against a prototype screenshot, then draw components and pages from those parts. Never redraw a part "close enough".
- Orbs come from `assets/orbs/orb-<hue>-<state>-<16|24|40>.svg`.
- Set the font family in every inline style; Paper falls back to system-ui silently. Before calling a page done, scan each artboard for system-ui text.
- After each page, run one read-only critique pass (cleanliness, usability, consistency with the ZenML Pro list, header and detail-panel layouts) and apply its simple fixes once.
- While a choice is open, keep the rejected options beside the pick for comparison.

## Before calling it done

- Every icon is Lucide, every icon button has a tooltip, every pressable shows the pointer.
- Only scale sizes and tokens are used; no stacked borders; no shadows on floating cards.
- Charts use the five layers above.
- Every state change moves, and nothing slides on navigation.
- Checked at 1024 and 400px, light and dark.
