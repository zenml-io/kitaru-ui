# Design rules: Kaizen theme

What to draw and build under `[data-app="kaizen"]`, including the ZenML and Kitaru screens that live inside Kaizen. How tokens are declared and kept zero-diff for other brands is in `CONTRIBUTING.md`; every motion value and import is in `MOTION.md`. Both standalone apps (`apps/kitaru-ui`, `apps/zenml-pro-ui`) run on this theme.

## Sources of truth

| What                                                                | Where                                                                                                                                                                                                                |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kaizen kit and screens                                              | Paper "Kaizen MVP" (`01M48MASXQ49CN3YTC31DP2950`). The 9.S\* kit artboards win over older pages; skip anything on a Superseded page.                                                                                 |
| Kitaru screens inside Kaizen                                        | Paper "Kaizen · Kitaru" (`01M59HCP2KJA1TVRRX9C09AQZJ`). Use the "…L" (ZenML layout) artboards; `backend-only` artboards are not built.                                                                               |
| Chart colors                                                        | Paper "Kaizen · Kitaru", page 13 "Chart colors", artboard K11.                                                                                                                                                       |
| Palette origin                                                      | Paper "Kaizen — Two Views" (`01M2QRM42H4ZW23RKNS6NR9FPB`), node DGU-0.                                                                                                                                               |
| Rebrand ramps                                                       | Figma `kSYMjdkwVZ7zvee8anxKz2` (nodes 4461:16928, 4461:17090), shipped as `--zen-<hue>-50…900` in `src/styles/zenml-palettes.css`.                                                                                   |
| Complex widgets (pipeline DAG, log viewer, artifact visualizations) | The existing monorepo component. Port its behavior and library, restyle with Kaizen tokens only.                                                                                                                     |
| References                                                          | Mobbin MCP, designeer.xyz, affectui.com. Take two or three principles (structure, motion) from a reference and rebuild them in the Kaizen skin; never copy a competitor's section order, layout skeleton or wording. |

When Kitaru or ZenML Pro conventions clash with Kaizen's, Kaizen wins: sentence case, "Invite", ink primary buttons, Kaizen sign-in. Asked to make two surfaces consistent with no direction given, change the ZenML or Kitaru side to match the Kaizen shell; if still unsure, ask which is the source.

## Principles

- **Minimal surface, full drill-down.** The default view carries the headline and the one decision. Everything the agent did stays one layer down: steps, tool calls, diffs, logs, screenshots. Move detail down a layer instead of deleting it.
- **One picture, no restating.** A visual replaces words; it never repeats what the headline, a status pill or a nearby element already shows. Collapsed rows show status plus one outcome, not counts, authors or timestamps.
- **Calm density.** One hero element, at most three content groups, plain rows instead of cards in cards, one filled button per area, status as icon and color, not extra badges.
- **Hashi first.** Map every piece to a Hashi part before choosing a layout or writing markup, and list each board part with its Hashi part in the plan. If none fits, add the part to Hashi with a story, then use it. No raw `<input>`, `<button>` or `<table>` in app code; before a PR, grep the diff for them and for hand-written chip or row classes. When a trigger must be a link, pass it through the part's `render` prop (`render={<a />}`), never a restyled copy.
- **Parity.** A redraw of an existing ZenML or Kitaru surface carries every field and state the live component and its API have. Check the feature's git history and issues for customer-driven fixes first.
- **Real parts.** A prototype preview, stage or demo of a shipped feature mounts the real components at real size, fed from fixtures (`@zenml/shared-kitaru` screens, Hashi `TimelineRow`, `TimelineAxis`, `TimelineMarker` and `buildTimeMap`, the ZenML `RunVisualizationCanvas`), and layers only the new interaction on top. Never write a parallel copy or edit `shared/kitaru` for a prototype; when two implementations exist, ask which is real before building.
- **Flows follow the product.** Map each step of a new flow against the real product order and the screens that already exist. Never ask for something a later step already asks; ask an easier question whose answer preselects it.
- **Backend-honest.** Before drawing a flow, read the backend API models and the current product form, and mark each step "works today", "frontend only" or "needs backend". An exploration may run ahead of the data model, but every value on it needs a source.

## Color

Use tokens, never hex in app code. The palette is warm stone and sage:

| Role                                                       | Token                                                                    | Value             |
| ---------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------- |
| Ground                                                     | `background`                                                             | #F6F3EE           |
| Surface                                                    | `card`                                                                   | #FFFFFF           |
| Ink                                                        | `foreground`                                                             | #413D37           |
| Muted text (AA)                                            | `muted-foreground-text`                                                  | #6E6055           |
| Line                                                       | `border`                                                                 | #E9E4DC           |
| Primary (selection, tabs, focus, links, running, progress) | `primary`                                                                | #5D7545           |
| Success (done, healthy, completed)                         | `success` / `success-text`                                               | #308639 / #157123 |
| Warning                                                    | `warning` / `warning-bar`                                                | #B07A1F / #D9B577 |
| Error                                                      | `destructive`                                                            | #A33A3C           |
| Kitaru chart focus series, never body or UI text           | `chart-focus-kitaru`; `chart-focus-kitaru-text` (focus value label only) | #E28C46; #995000  |

- Success is never sage. Pick by meaning: done means success, in progress or interactive means sage.
- Filled primary buttons are ink (`--button-primary` is `--foreground`, light ink in dark), one per area; sage never fills a button.
- The rebrand ramps are add-only, for new badges, tags and small accents. They never replace a Kaizen color, and they don't go into charts.
- Never use color alone to carry meaning; pair it with an icon or text.
- Purple is never a UI accent, chrome or status color (queued and provisioning are teal). It appears only as a code-syntax color and on the "Other" artifact type mark.
- Fix a text-contrast failure with a scoped `-text` companion token (like `success-text`), never by darkening a shared base token; base tokens also feed dots, fills and charts.
- Never match a board with arbitrary values, one-off overrides or new color literals: use the component's variant, then the closest token, or propose a Hashi variant.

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

A Kitaru session's status says whether it ran: a recorded session with a bad answer is completed. Pass and fail live in evaluator rows, never in the status.

Chat rows in the bots sidebar carry a status-colored dot only while unread (`isUnread`: the backend's `last_activity` is newer than `last_read`), and it clears once the thread is on screen (`useMarkReadOnScreen`). Run, session and job tables keep their status mark; status in tables follows [Tables](#tables).

### Kitaru node and span kinds

| Kind             | Icon (Lucide)      | Tile                                           |
| ---------------- | ------------------ | ---------------------------------------------- |
| LLM              | `MessageSquareDot` | `primary-muted` ground, `primary-text` icon    |
| Tool             | `Wrench`           | `primary-muted` ground, `primary-text` icon    |
| User             | `User`             | 1px `border`, `keycap` icon                    |
| Agent            | `MessageCircle`    | 1px `border`, `keycap` icon                    |
| Any failing node | same icon          | `destructive-muted` ground, `destructive` icon |

Tiles are 20px with radius 4 and a 12px icon. Kitaru's orange `primary` for LLM spans and blue `info` for checkpoints don't carry over; Kitaru's retired checkpoint, flow and wait spans have no Kaizen tile.

Kitaru has no DAG: show a session as a `TimelineWaterfall` (as `SessionTimelineView` does), never a node-link graph.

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

- Rethink Sans for UI, JetBrains Mono for code, ids, paths and values; author and user names stay in Rethink Sans, even beside mono ids. In tables, mono is only for the id under the row title; titles and numbers are sans (see [Tables](#tables)). Mono carries `font-size-adjust: ex-height 0.496` so it matches the prose beside it; don't size mono per spot.
- Strict scale: 12/16 (meta, labels, column headers, table cells), 14/20 (default UI and body), 16/24 (emphasis, card titles), 20/28 (page titles), 24/32 (display). 10px only for initials and tiny durations. Never 11, 13, 15 or 18. Use the Hashi type roles (`text-label`, `text-body`, `text-title`, `text-h20`, `text-h24`, …).
- Micro text (chips, counts, cap labels) is medium weight at most; semibold is reserved for table column headers and the current breadcrumb. Cap labels are sans, not mono.
- A header and its inline meta share one size and face. Activity rows (thoughts, commands, tool calls) are all 12 on a 28px row.
- Detail-header metadata (kind, attempt, sha) renders as chips; author and date stay plain muted text. This is the one exception to a header and its inline meta sharing a size and face.
- Text inside a details panel (the `panel` of `DetailPanelLayout`) is 12px, headings included.
- Workspace and project overviews get a 12/16 weight-500 muted pre-title ("Workspace", "Project") above the 24px mono name.

## Shape and lines

- Radius: 4 for small controls, 8 for fields and cards, 12 for floating cards. Never 6. In classes that is `rounded-sm` (4), `rounded-lg` (8) and `rounded-xl` (12); `rounded-md` computes to 6px, so never use it. Only status, role and policy pills, count badges and true circles are fully round; content and tag chips keep the control radius.
- Cards, floating ones like the outputs card included, use the 1px line and no shadow. Overlays carry a shadow: pop (`shadow-md`) for popovers, hover cards, menus, selects, tooltips and alert dialogs; palette (`shadow-xl`) for dialogs.
- Inputs, checkboxes, switches, select triggers and toggles carry no shadow. A field stands off the page by its white fill (a low-opacity fill in dark), never by tinting the column around it.
- A control over a cover or media uses the translucent chip (about 90% background, 1px border, small blur, pop shadow (`shadow-md`)), never an opaque fill.
- One border per seam. A header under a toolbar has no top border; the last row above a bordered footer has no bottom border.
- No colored left-edge bar on cards, rows, callouts or quotes, for selection, severity, category, emphasis or anything else, in code and in Paper. All four sides take the same 1px `border`. Selection is the `accent` background; severity or kind is a chip. The only exception is the timeline span row.
- Keep the markers that say what kind of content something is: table header fill and row borders, the code chip, status pills.
- Under Kaizen a `Badge` with `variant="outline"` has no border or fill (`--badge-border: 0`) and reads as plain text; use `neutral`.

## Icons and controls

- Lucide only (`lucide-react`), default stroke 2 at every size. Never hand-draw or approximate an icon, in Paper or in code.
- Icons in table and list rows center vertically on the cell, even beside a two-line stack.
- Every icon-only button is a Hashi `IconButton`: its label shows as a tooltip, with its shortcut as a keycap (`keys`). No bare `Button` with only an `aria-label`, no native `title`. Panel toggles never show a pressed fill; only the tooltip text flips.
- The three-dots overflow button is always ghost: no border, no fill.
- Every status icon shown without its status word names the status in a tooltip: give `StatusMark` a `label`. Skip the tooltip (`tooltip={false}`) only where a hover card on the same element already names it.
- Every pressable is a real button, link or role so it gets the pointer cursor.
- A card with its own buttons, menus or chips links only its identity column, never the whole card.
- A labeled button runs one action. No create menus on "New chat".
- `Button` takes layout classes only (gap, padding, width, visibility), never font, color, background or border classes on it or its icon. Map each use to an existing variant (`default`, `secondary`, `outline`, `outline-destructive`, `ghost`, `destructive`, `link`); never add or change a variant to absorb an override; list the misfits instead. A blocked control is `disabled`, not a faded `aria-disabled`.
- A filled control with white text darkens on hover (`hover:bg-[color-mix(in_oklab,var(--color-X)_88%,black)]`, as `Button` `destructive` does), never `hover:bg-X/90`, which lightens it and can drop the label under 4.5:1.
- Never ship a control with a no-op handler or a "not built yet" hint; build the real dialog, menu or state, or leave the control out.
- Grouped pickers order groups: current context, safe common actions, actions with side effects, then create-new or destructive last. A warning for a whole group shows once under its heading.
- People: first-letter avatar, tinted per person. Bot orbs: 24px in one-line rows, 32px in two-line rows, 40px in headers.
- Destructive deletes of named objects use `TypedConfirmDialog`: the user types the name to confirm.
- Text cut by an ellipsis or clamp shows in full on hover (`TruncationHints`, mounted once per app).
- Every tinted message surface is the Hashi `Alert` (pass `icon={null}` when the board draws no icon; the default adds one per variant), and every pill or chip is a Hashi part (`Badge`, `StatusPill` or a named chip). Dismissible banners and notices are the `Alert` in the neutral variant with a dismiss handler, never hand-rolled card markup.

## Brand marks

- Onboarding and focus screens (a centered logo above one card): the real ZenML logo from `ZenmlLogo`, in ink, 150×32.
- App rail (kitaru-ui, zenml-ui): the product's mark in `BrandMarkTile` (`brand="kitaru"` or `"zenml"`, 28px) in the `RailOrg` slot; Kitaru's tile is `--kitaru-mark-ink` on `--kitaru-mark-tint` (#FCEEE2), and `--kitaru-mark-tint` on `--kitaru-mark-brown` in dark. Never the Ask orb, and never a made-up mark.
- A workspace shows a `WorkspaceAvatar`: a square gradient set by workspace type, with no letter (Kitaru: a literal orange gradient, #EEB97B to #EC785B through #E99355, hue-shifted per slug); a real logo goes through `imageUrl`.
- Kitaru: `KitaruLogo` (the last path is the mark alone). The March `kitaru-brand/logos` files are pre-pivot; don't use them.
- Bots: the Hashi `Orb`, never redrawn.
- Orbs show the face by default (the `default` state); `working` replaces it only while the bot works, and `success` once a chat settles. A screen's main orb is 96px and animated (48px above a heading), and turns to the `stone` hue on failure.
- A third-party service (connectors, providers, sign-in) shows its full-color mark from `assets/service-logos`, never a letter tile or generic icon; GitHub stays single-color.

## Layout

- Shell: rail with Kaizen sections, then the workspace tile and that workspace's product nav. The breadcrumb starts with the workspace dropdown; workspace and project dropdowns end with a link to their overview page. Rail items open the working view, not an overview.
- The navbar breadcrumb runs the full canonical path to the current entity, however the user arrived; how they arrived goes in a header chip. Separators are a light slash in the border color; only the current crumb is semibold.
- Expanding a rail or sidebar pushes content; nothing overlays.
- Side panels follow the 9.S4 Panel: default 440px, resizable from a 1px edge (hover: 2px sage line and grip), no width readout. Dragging past the minimum hides the panel; it comes back from an expand icon in the header, left of the title. No edge tabs or rails for collapsed states.
- Every side column is a Hashi `PushLayoutSide` or `PushLayoutSlot`, never a page-local `<aside>`, and its header toggle always renders. A resize drag ends on pointerup, pointercancel and lost capture.
- Drawer and panel bodies: facts first with no header, then `DockSection` folds; "All details" is a closed fold.
- Key-value and checklist rows use three left lanes: a fixed status-icon slot, a fixed-width label, then the value left-aligned right after it.
- Complex editing (changed-config runs, schedules, component config, resource pools) opens a full-screen editor that keeps the Kaizen shell, with full-depth crumbs in the navbar and Cancel or Back at the left of its footer; simple forms stay in the drawer.
- Wizards show a row of step lines at the top of the card, merge related steps into one card, and collapse each answered choice into a compact row with Change.
- Onboarding checklists (`OnboardingChecklist`): one anchor per step, a tick only on evidence the product observed (never on a click), the checklist and the tour are one object, and a step shows its literal mechanism (the real CLI string).
- Sticky table headers (`stickyHeader`) give sticky cells an opaque background in every state, never `bg-inherit` or a translucent tint, and the selected row takes no hover tint.
- List filters use Hashi `ConditionFilter` (`connectors` default `"row"` on Kitaru lists; `"single"` on ZenML lists, whose query takes one logical operator), whose one trigger reads "Filter", the single rule or "N rules"; never a chip row or a hand-built popover, unless the screen keeps a staged Apply builder. Offer only fields the list endpoint accepts, mapped to their backend names; no ID fields, and no negations on name-or-ID fields.
- Comparisons use `ComparisonTable`: one column per side, named by what tells them apart (`Run #3 · v14`), values right-aligned in mono, delta last; never `a → b` pairs. A delta takes a direction color only where the metric declares which way is better; counts stay neutral. Paired timelines give each step one chart color, the same in both panes.
- Empty and access states use the full `Empty` anatomy with the entity's own row icon: a title and one action, plus a body line only when the state is unclear without it. Never restate the page header or invent facts, and offer each action once. One empty state per view; an error replaces it, and zeros carry no success or failure color. When the action depends on something missing, name the blocker and inline its create action or link to it; never show a disabled action.
- Option lists (menus, selects, settings nav) use `GlideHighlight`; rows never paint their own hover background.
- Settings render from one nav definition. There is no Project settings group.
- A pannable canvas (pipeline DAG) keeps the selection in view: when a panel opens or closes, it glides to center the selected node horizontally, zoom unchanged.
- Narrow page headers fold the middle breadcrumb levels behind a ⋯ button that opens a menu on hover (`PageHeader`).
- Identity headers reuse the existing idioms, never ad-hoc `Badge` or `Button` compositions: `PageIdentityHeader` takes its meta as a bare fragment, and status is `WorkspaceStatusDot` with its mapped label (`getWorkspaceStatusLabel`), as in `WorkspaceIdentityBand`.
- Vendor stylesheets outside a cascade layer (React Flow) beat Tailwind utilities. Style them through their CSS variables and check the computed value. Secondary canvases sit on the same subtle ground as the bots sidebar.
- Test layouts from 1024 down to 400px wide.

## Tables

Every table is a Hashi `DataTable` (the product shells `ListTable`, `SettingsTable` and `AdminTable` wrap it). Build each cell from the part named here; if none fits, add one to Hashi first.

- First column: `TableIdentityCell`. The title is sans, even for an object name or an id. The second line is the mono short id (`subtitle`); a description or schedule follows it in `subtitleMeta` (12px muted sans), never as sans inside `subtitle`. Badges beside the title go in `meta`. The link that stretches over the row takes `tableRowLinkClass`.
- Run, session or job status: a 16px `StatusMark` in the identity cell's `media`, the status word in its tooltip; no Status column. Where the list filters by status, the mark is a `StatusMarkFilter`, a button that sets the filter. A Status column is only for a row with no title cell: a 14px `StatusMark` with a 12px label, or `StatusPill variant="execution"`.
- A run named in another object's row ("Latest run", "Producer run"): `RunBadge`, a square badge tinted by the run's status with its status mark, then the run's number (`#0423`) or, without one, its short id. Linked, it hovers with a stronger tint, never an underline.
- Lifecycle status (active/inactive, new/reviewed, pending/done, a deployment or worker state): `StatusPill variant="dot"` in its own Status column, with tone `active`, `running`, `stopped`, `success`, `info`, `warning` or `error`. Never show one status twice in a row: a table with a Status column drops the matching badge from the title.
- A status the row can change in place (Active on a key or an account) is a `Switch`, in every table. The dot pill is only for a status the table cannot change.
- Another object: `TableReference` (its icon, then its name), linked through `render` when the object has a page (a host link wrapping it takes `tableReferenceLinkClass`). No per-table link classes.
- Kind or type: `KindBadge`, a plain neutral square badge, no icon.
- Version: `VersionBadge`. A link wrapping it takes `versionBadgeLinkClass`.
- Resource quantity (gpu, cpu, memory): one square light `Badge` per resource, tinted by kind: gpu `default`, cpu `info`, memory `teal`, anything else `neutral` (`resourceKindBadgeVariant` in `shared/zenml`). Never a status color.
- List of names: `BadgeList`, filled neutral chips, as many as fit, then a `+N` chip whose tooltip lists the rest.
- Number (cost, tokens, duration, count, score): sans, `text-foreground`, `tabular-nums`. Not mono, not muted.
- Date or time: `Timestamp` (muted). A missing or invalid date is the missing value; a date that never happened reads "Never" (`never`).
- Expiry: the `Timestamp`, plus a pill (`pill`) only once it has expired or is close.
- Missing value: `MissingValue`, a faint dash (`text-faint-foreground`).
- Row actions: `rowActions`, or a last column with `pinned: "end"`. Icon controls are `IconButton`s. A labeled button in a row is `size="xs"`, its icon at the size's default.
- Badges in cells are 12px (the `Badge` default). No `size="xs"` badge in a cell.
- Cells and headers are left-aligned; only the row-action lane sits right, 8px from the edge.
- The row-action lane (`END_LANE_CELL` in `DataTable.tsx`) hides icon controls until the row is hovered or focused or its menu is open; a button with a text label stays visible, unless it shares the lane with an icon control: then both show on hover. Never add a per-table hover or `justify-end` wrapper.
- A pinned lane floats over its row: nothing at rest, so cells read up to the table's edge; on hover, focus or an open menu it is a surface in the row's color with a 16px fade on its left. The trailing fade shows only while the table scrolls on under it. A lane holding only a labeled button is always that surface.
- A leading checkbox (`selection`) appears only where a bulk action exists.
- Columns sort for real (`sortable` with a controlled `sort`; `sortValue` in `SettingsTable`) and resize. A table wider than its page scrolls sideways; columns leave only through the Columns menu. The first column keeps at least 280px.
- Column widths: the first column is the fluid one (`defaultWidth: 0`), or declares at least 280. A date column is at least 144, so a date with its year and time fits. A run badge column is at least 120.
- Tokens only; no new colors in cells.

## Chat and bots

- The bots sidebar is a tree: per bot a 12px chevron, a 24px orb and the name; under it, one-line chats on 28px rows with a status dot only while unread (see Status). The rail's Bots item opens the last chat with this sidebar; the Bots grid is reached from the sidebar title.
- The thread reads in time order: trigger, the bot's steps, the finding as a message, then evidence.
- Bot replies use typed data blocks (table, chart, diff, finding). The bot picks one component per data shape, and each block replaces words instead of repeating them.
- The outputs dock (`OutputsDock`, `OutputsCard`) shows while a chat is working or needs the user, and starts closed on settled chats. Anything that only lives in it also shows as a line in the thread.
- Question and approval blocks keep one card across states: open shows the "Needs you" label, numbered options with "Other…" last and a footer with the send action; closed drops the label and footer; answered shows the decision where the buttons were. The bot's prose stays a message outside the card.

## Motion

Every new screen ships with motion; values and imports are in `MOTION.md`.

- Every state change animates with the house vocabulary (fold, row-in, swap, arrive, cascade, fade) and transform/opacity only.
- No sliding on navigation: no cross-page `layoutId`. A morph is a one-shot FLIP from the press that caused it.
- Arrivals animate form (grow, unfold from the mark, reveal the label), never a color flash.
- Opening a docked panel glides the content edge and fades the panel in; the main window never slides.
- No fake typewriter reveal; text appears the way the backend sends it.
- A filled logo animates through a mask over its real path, never by stroking its outline.
- Respect `prefers-reduced-motion`.
- Entrances play only when a value changes after mount (`useChanged` from `@zenml/hashi/hooks/use-changed`), never on first render. Every `layout` prop gets a `layoutDependency`. Check motion by sampling positions per frame, not by eye.

## Copy

- Write with the `zenml-voice` skill: medium product UI, audience developers, Kitaru tier for replay, traces and evaluations.
- Sentence case. Shortest version that's still clear.
- UI copy states what the backend does: durations, limits, fields, what happens next. Replace a design string that is vaguer than the backend. Never show a number, total, sort, claim or command the backend can't back (no estimated costs, invented rates, "our team has been notified" or a CLI command that doesn't exist); label a computed number with its window ("last 100 runs").
- A step adapted to an earlier answer never announces the routing ("we'll send you…"); it shows a short because-line ("Because you build AI agents…"), an escape hatch for a wrong or empty answer, and a default for people who skipped the question.
- No design or planning vocabulary, puns or overclaims in UI strings: `zenml-voice`, `references/medium-dial.md` (Product UI, Internal words).
- No-entitlement and terms fallbacks sell instead of block: one preview page of the feature, a contact action for admins only, no button for members, and no popups or overlays.
- Internal codenames stay out of customer-facing strings: `zenml-voice`, `references/banned-moves.md` (Internal codenames).
- ZenML stack components have key:value labels; models have tags. Don't rename one to match the other.
- ZenML says runs; Kitaru says sessions, and an experiment's children are runs ("Run #N"). Never "Execution" in new copy; "Running" stays a status.
- Kitaru's top-level object is the agent where ZenML has projects; take Kitaru nav and tab labels from `shared/kitaru` (`KitaruRailSections`, `agent-tab.ts`), not older boards.
- An empty table value shows `—` (`ComparisonTable`'s `missing` default); the em dash ban covers prose, not placeholders.
- Sample data uses neutral names (Acme, default), never names from someone's test org.

### Access and roles

- Org roles carry the scope: Org admin, Org manager, Org member, Org viewer, Billing admin. Workspace and project roles: Admin, Developer, Contributor, Viewer, plus custom roles.
- Levels: resources are "Can read" / "Can edit"; bots are "Can use" / "Can edit". "Owner" appears only on bots, because resources have no owner field.
- One access marker, an icon before the role: users for access through a team, shield for Org admin, corner arrow for access from the workspace. Direct access has no icon. Tables with markers carry a legend.
- Every person-like row has a subline: the email, "N people" for a team, or "Service account".
- Bot sharing lives only on the bot's Sharing tab.

## Working in Paper

- Build parts before pages: serialize the prototype's real parts (orbs, buttons, pills, chips, inputs) from the live app with `data-app="kaizen"`, compare each against a prototype screenshot, then draw components and pages from those parts. Never redraw a part "close enough".
- The shell (rail, header, crumbs, tables) comes from the live prototype or a board cloned from it, never a prose description; kit artboards supply only parts the prototype lacks.
- Before adding boards to an existing Paper file, check its shell, fonts and tokens against the "Kaizen · Kitaru" kit; if the file predates the Kaizen theme, start a new file from the kit's tokens and parts.
- Orbs come from `assets/orbs/orb-<hue>-<state>-<16|24|40>.svg`. The `stone` and `ochre` hues have no SVG.
- Icons are inline SVG from the real Lucide paths (12 inside node and span kind tiles, 14 toolbar, 16 standard, 20 emphasis). Record kinds take their icon from the prototype's `EntityIcon` map, never a guessed Lucide icon.
- Set the font family in every inline style; Paper falls back to system-ui silently. Before calling a page done, scan each artboard for system-ui text.
- Every color on a board maps to a repo token. Paper stores hex whatever you write, so check each color against its token rather than re-entering colors in another notation.
- After each page, run one read-only critique pass (cleanliness, usability, consistency with the ZenML Pro list, header and detail-panel layouts) and apply its simple fixes once.
- While a choice is open, keep the rejected options beside the pick for comparison.

## Before calling it done

- Every icon is Lucide, every icon button has a tooltip, every pressable shows the pointer.
- Only scale sizes and tokens are used; no stacked borders; no shadows on cards, floating ones included.
- Charts use the five layers above.
- Every state change moves, and nothing slides on navigation.
- Checked at 1024 and 400px, light and dark (zenml-ui, kitaru-ui, zenml-pro-ui and kaizen-prototype each mount a theme switch).
- Measured, not eyeballed: nothing overflows at 1280 and 1024 with side panels open; sibling chips match in size, height, radius and font; reused parts match in computed color in both themes.
- Every drawn part was diffed against its source component's variants: size, radius, padding, type, token, icon, rest and hover.
- Every state (failed, paused, empty, selected, expanded) is reachable in stories or fixtures without touching code.
- Every string is copied from its source or written with `zenml-voice`; nothing on the screen is invented.
