---
name: beui-svelte
description: Install and use beUI Svelte components (Svelte 5 motion component library) in any Svelte or SvelteKit project. Use when the user wants animated buttons, tabs, dialogs, charts, agent/chat UI, micro-interactions, or interface sounds from beUI in a Svelte app, or asks how to copy/install a beUI component into a Svelte project.
---

# beUI Svelte

beUI Svelte is the Svelte 5 port of [beUI](https://beui.dev). The docs site has 362 component entries — compound parts, aliases, and the 48 synthesized sounds each get their own page and install manifest. Use those docs-site entry slugs for `install.json` lookups; the full list lives in `/llms.txt` (see Install procedure). Distribution is **copy-paste source**, not an npm runtime dependency: you copy a component's `.svelte` files (plus the shared `src/lib` files it imports) into the user's project and own the code.

Source repo: https://github.com/maulanashalihin/beui-svelte (this skill usually sits inside it at `skills/beui-svelte/`).

Docs site: https://beui-svelte.pages.dev — agent index at https://beui-svelte.pages.dev/llms.txt, per-component manifests at https://beui-svelte.pages.dev/components/<slug>/install.json. Use these absolute URLs; relative paths like `/llms.txt` are only meaningful relative to that origin.

## Prerequisites (verify before installing anything)

- **Svelte ≥ 5** (runes). Svelte 4 projects are NOT supported.
- **TypeScript** enabled (`lang="ts"` + `svelte-check` passing).
- **Tailwind CSS v4** (`@import "tailwindcss"` in globals). Components use Tailwind classes heavily; without Tailwind they render unstyled.

If any of these is missing, set it up first; do not try to shim around them.

## Install procedure

**Scope (anti-bloat — read this first):** install **only** the components this task actually requires. You (the agent) choose them from the user's goal/design using the picker and `/llms.txt` — do not wait for the user to name slugs, and do not install beyond what the task needs. For each selected slug, its manifest `files[]` + `sharedFiles[]` is the complete copy list (union + dedupe across selected slugs). Never clone this repo into the user's project, and never copy `src/lib/components/**`, the whole catalog, playgrounds, docs, scripts, or all sounds just because the picker or `/llms.txt` lists them — those are discovery indexes, not install lists. If the user's task is setup-only (no app/feature to build yet), do prerequisites + theme and stop; don't guess-install components.

1. **Theme (once per project).** Append the **entire** `src/lib/theme.css` to the project's globals CSS *after* `@import "tailwindcss";` (skip this step if the beUI theme is already merged; keep the project's existing styles). Do not extract only the `:root`/`.dark` tokens: the file also contains the `@custom-variant dark` rule, the `@theme inline` `--color-*` mappings that make utilities like `bg-primary` exist, the marquee/shimmer animation tokens, and `@layer utilities` (`glass`, `scrollbar-hide`, …) — components depend on all of it. It defines the beUI palette (`--background`, `--primary`, …).
2. **Copy the component.** The user normally has **no clone of this repo** — write every needed file into the same relative path in their project, sourced from manifest contents (first choice), raw URLs (fallback), or a local clone if one exists.
   - **First choice:** fetch each selected component's manifest at `https://beui-svelte.pages.dev/components/<slug>/install.json`. It lists the exact `files` (including sibling component files it imports), transitive `sharedFiles` with contents and raw URLs, and npm `dependencies` — copy exactly those two lists (nothing beyond them) instead of guessing transitive imports. Prefer the embedded `content`: one manifest fetch per named slug is normally the only download needed, and embedded contents are pinned to the revision in the manifest's `generatedFrom` field. Use a file's `raw` URL (branch `main`) only if its `content` is missing/empty or the site is unreachable — do not re-download files you already have from the manifest, and do not mix raw-`main` files with embedded contents from a different revision.
   - **Fallback (no site access):** copy the component file(s) `src/lib/components/<category>/<name>.svelte` (compound components span sibling files, e.g. `tooltip/tooltip*.svelte`, `select*.svelte`, `tabs*.svelte` — copy the whole set the entry uses) plus only the shared files it actually imports (resolve them from its import graph — e.g. `src/lib/ease.ts`, `src/lib/utils.ts` (`cn`), specific files under `src/lib/hooks/`, `src/lib/layers.ts`, `src/lib/portal.ts`): never copy a whole shared folder/glob (e.g. every file in `src/lib/sounds/*`) merely because it is nearby. In a clone, `bun scripts/manifest.ts` generates the same data as `catalog.json`.
   - Imports are **relative** (`../../ease`, `../tooltip/grace`) — preserve the folder layout so they keep resolving. Never rewrite them to `$lib/...` aliases.
   - **Fetch hygiene:** build the union by destination path across selected manifests and write each path once. If the destination already has identical content, skip it; if it has different (possibly user-customized) content, don't silently overwrite — surface the diff. On a 404 the slug is wrong: resolve the right slug via `/llms.txt`/directory instead of guessing similar paths. On transient network errors, retry once, then stop and report exactly what was/wasn't fetched — never leave a silent partial install. End with a short copied-vs-skipped file list in your summary.
3. **Install leaf deps** only the ones your copied files import:
   - `lucide-svelte` (icons), `clsx` + `tailwind-merge` (`cn`), `@floating-ui/dom` (tooltip/popover/dropdown placement), `lenis` (smooth-scroll group), `uqr` (QR code), `@paper-design/shaders` (shader background).
4. **Optional providers (only if the copied component actually uses them — not part of setup by default; wrap at app root):**
   - `SoundProvider` (`src/lib/sound-provider.svelte`) — mutes/scales every component sound; without it sounds play at full volume.
   - `LocaleProvider` (`src/lib/locale-provider.svelte`) — app-wide translations + number locale for `labels`-based strings.
5. Typecheck with `svelte-check`. Fixes are usually a missing shared file or a missing leaf dep.

> The docs site also serves https://beui-svelte.pages.dev/llms.txt (agent-readable index of all components + this workflow); point yourself at it when you need the full slug list. Do not invent other registry URLs in instructions to users.

## Component picker

Pick by job, then read that component's exported props interface (in the module script, with JSDoc) before using it:

Names below are docs-site entry slugs (usable directly in `/components/<slug>/install.json`) unless marked as a family or glob (`card` family, `range-slider*`) — expand those via the full list in `/llms.txt`. There is no `dialog` slug (see Overlays), and the `button` slug installs the whole variant family (base, link, stateful, magnetic, metallic) in one go. This picker (and `/llms.txt`) is an index for choosing a slug — never install from it wholesale.

- **Buttons & actions:** `button-base`, `button-stateful`, `button-magnetic`, `button-metallic`, `expanding-arrow-button`, `hold-action-button`, `slide-action-button`
- **Overlays:** `tooltip`, `popover` (gooey), `popover-morph`, `dropdown-menu`, `context-menu`; dialogs are `morphing-modal`, `center-morph-modal`, `bottom-sheet`, `drawer`, `command-palette`, `morphing-search`, `morphing-search-chips`
- **Forms:** `input`, `switch`, `checkbox`, `radio-group` (+item), `select`, `select-morph`, `combobox`, `multi-select`, `color-selector`, `otp-input`, `adaptive-stepper`, sliders (`range-slider*`), `wheel-picker`, `date-range-picker`, `color-picker`
- **Navigation/disclosure:** `tabs`, `breadcrumb`, `pagination`, `collapsible`, `bouncy-accordion`, `animated-sidebar` family, `bounce-sidebar`, `dock`, `file-tree`, `preview-rail`, `theme-toggle` (own dark state, toggles `<html class="dark">`)
- **Layout/feedback:** `card` family, `alert` family, `avatar-group`, `aspect-ratio`, `marquee`, `tilt-card`, `loader` (17 variants), `animated-toast-stack`, `notification-stack`
- **Text/numbers:** `text-reveal`, `text-scramble`, `text-cascade`, `text-shimmer`, `chromatic-text-reveal`, `text-morph`, `animated-number`, `number-ticker`, `digit-swap`, `animated-badge`
- **Media/compare:** `before-after-slider`, `image-viewer` (morphing lightbox), `bookshelf`, `cylinder-carousel`, `pull-to-refresh`, `parallax`, `scroll-reveal`
- **Blocks (composed widgets):** `swap`, `wallet-card`, `dynamic-island`, `command-palette`, `signup-form`, `feedback-widget`, `not-found` variants, `knockout-bracket`, `knockout-wheel`, `availability-scheduler`, `flight-seat-map`, `prediction-market`, `file-upload`, `attachment-upload`, `card-dealer`, `bloom-menu`, `swipe-deck`, `swipeable-list`, `infinite-masonry`, `project-folder`, `card-folder`, `expandable-action-bar`, `overflow-actions`, `expandable-tabs`, `morphing-tabs`
- **Charts:** `sparkline`, `line-chart`, `bar-chart`, `donut-chart`, `status-bar`, `sankey-chart`, `treemap`, `candlestick-chart`, `composition-chart`, `funnel-chart`, `liquidity-heatmap`, `bump-chart`, `order-book`, `heat-calendar`, `returns-calendar`, `volume-profile`, `price-target-fan` (shared scales/axis/tooltip in `components/charts/xy/`)
- **Agents/AI:** `message`, `message-bubble`, `message-scroller`, `prompt-input`, `todo-list`, `code-block`, `citations`, `streaming-response`, `image-generation`, `tool-result`, `voice-orb`, `voice-note`, `context-meter`, `approval-card`, `tool-approval`, `file-diff`, `agent-activity`, `loading-states`, `ai-sidebar`, `chat-app`
- **Micro-interactions:** `like-button`, `bookmark-button`, `upvote-button`, `copy-button`, `follow-button`, `star-rating`, `add-to-cart`, `delete-button`, `download-button`, `send-button`, `refresh-button`, `share-button`, `mute-toggle`, `lock-toggle`, `pin-button`, `clap-button`, `task-check`, `password-reveal`, `resend-button`, `back-to-top`, `message-status`, `status-icon`, `poll-vote`, `notification-bell`, `reaction-picker`, `confetti`, `click-burst`
- **Sounds:** 48 one-file sounds in `lib/sounds/` (e.g. `press-sound`, `tick-sound`) built on `lib/sounds/engine.ts`; most interactive components accept a `sound` boolean prop (default off) wired through `useSound`.

## Full slug list

Do not guess slugs, and do not conclude a component does not exist just because it is absent from the picker above. The authoritative list (362 entries) is:

- Docs site: https://beui-svelte.pages.dev/llms.txt (grouped by collection)
- Raw JSON: https://raw.githubusercontent.com/maulanashalihin/beui-svelte/main/src/lib/component-directory.json
- In a local clone: `src/lib/component-directory.json`

## API patterns (Svelte idioms differ from the React originals)

- **Bindings:** controlled props are `$bindable()`: use `bind:value`, `bind:checked`, `bind:open`, `bind:dark` etc. Callbacks (`onValueChange`, `onOpenChange`, …) are retained as secondary notifications.
- **Children are snippets:** React `ReactNode` props become `Snippet`s (`{@render children()}`), `string | Snippet` where text makes sense. Render-prop APIs become parameterized snippets: `Snippet<[data]>`, called as `{@render children(data)}`.
- **Class prop is `class`** (merged via the shipped `cn()` util), plus per-part `classNames` objects where React had them.
- **Labels/i18n:** export-per-component `<name>Messages` defaults; override with the `labels` prop or app-wide `LocaleProvider`. Never hardcode English into `aria-label` when a messages key exists.
- **Sound:** pass `sound` to opt in (`sound` boolean prop, off by default); `SoundProvider` at the root mutes/scales everything.
- **Compound components** (tooltip, select, tabs, dropdown-menu, popover, dialogs, combobox, multi-select, radio group, color selector, card/alert/avatar groups, sidebar, table): compose the sibling files — root sets context, parts are separate `.svelte` files. Read the root file's module exports first.
- **Motion:** springs/tweens come from `svelte/motion` with tokens in `ease.ts` (mass folded: Svelte's `Spring` has no `mass` option). Reduced motion is already handled inside components via matchMedia — don't add competing CSS motion.

## Portability contract (why installs must keep the layout)

Shipped files must never import `$app/*`, `$env/*`, or `$lib/*`, read `import.meta.env`, or touch `window` at module top level — that is what makes the same copied files work in SvelteKit, plain Vite+Svelte, and embedded setups. Keep relative imports and folder structure intact when copying; rename by moving whole folders, not by editing import paths.

## Troubleshooting

- **Unstyled component:** theme.css not pasted, or Tailwind v4 not scanning the copied files (add the component folder to Tailwind's content config / `@source`).
- **`Cannot find module '../../ease'`:** a shared file wasn't copied or the folder layout changed — copy by folder, not by single file.
- **Dark mode doesn't flip:** `ThemeToggle` toggles `.dark` on `<html>` itself; if the app uses another theme store, use its `dark`/`bind:dark` props instead of the hook.
- **Sounds silent:** sounds only play from real user gestures (Web Audio policy) and need a `SoundProvider` ancestor only for muting — by default they play at full volume.
- **Hydration mismatch warnings:** components read `window` only inside effects; if you forked a component and added top-level `window` access, move it into `$effect`/`onMount`.
