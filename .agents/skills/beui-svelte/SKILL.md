---
name: beui-svelte
description: Build or edit any UI in this Dulak Svelte 5 + Inertia + Tailwind v4 template with its native beUI design system (src/client/components/ui/). Use for pages, auth forms, layouts, cards, tables, menus, badges, alerts, collapsed sidebars, command palettes, theme toggles, and porting new be-ui (beui.dev) components to Svelte, so generated apps keep one consistent beUI visual language (tokens, pill controls, cards) instead of inventing a parallel style.
---

# beUI Svelte — Dulak's UI design system

This template's UI is a **native Svelte 5 port of beUI** ([beui.dev](https://beui.dev)):
beUI's verbatim theme tokens plus hand-ported Svelte primitives in
`src/client/components/ui/` (class maps copied verbatim from the React source,
animation adapted to CSS). There is exactly one design system here.
Everything visual — new pages, edits, generated features — must be composed
from the tokens and components below. Never invent a parallel palette, spacing
system, or one-off component CSS.

Upstream React source of truth: `be-ui` repo `components/motion/*.tsx`
(docs: `https://beui.dev/r/<slug>.md`). Read it before porting (see §4).
The sibling Vue template (`template/vue-tailwind`, skill `beui-vue`) carries
the same system — its `ui/` class maps and `styles.css` are the reference
when a primitive already exists there.

## 1. Tokens (non-negotiable)

Tokens live in `src/client/styles.css` (beUI theme, verbatim from
`https://beui.dev/theme.css`) and are bridged to Tailwind v4 utilities via
`@theme inline` in `src/client/tailwind.css`. Dark mode is `[data-theme="dark"]`
+ `.dark` on `<html>` (set by `themeBoot` in `src/server/inertia.ts` and the
Layout theme effect) — utilities switch automatically via `var()`.

Use token utilities only:

- Surfaces/text: `bg-background`, `bg-card`, `bg-muted`, `text-foreground`,
  `text-muted-foreground`, `text-card-foreground`, `border-border`,
  `border-border-strong`
- Actions/status: `bg-primary`, `text-primary-foreground`, `bg-accent`,
  `text-destructive` / `bg-destructive`, `text-success` / `bg-success`,
  `border-success/30`, `bg-warning/15`, `ring-ring`
- Focus: `focus-visible:ring-2 focus-visible:ring-ring`, input focus
  `border-foreground/40 ring-2 ring-ring/40`, error `border-destructive ring-2 ring-destructive/25`
- Custom utilities (from `tailwind.css`): `glass`, `glass-strong`, `glass-thin`,
  `press`, `scrollbar-hide`, `mask-radial-fade`, `mask-b-fade`, animations
  `animate-marquee`, `animate-shimmer`

Banned (deleted legacy Dulak tokens and palettes — do not reintroduce):

- `--bg`, `--surface`, `--text`, `--muted`, `--primary-soft`, `--primary-hover`,
  `bg-bg`, `bg-surface`, `text-text`, `text-muted`, `bg-primary-soft`,
  `rounded-radius`, `shadow-card`
- Hardcoded palette classes (`emerald-*`, `green-50`, `red-200`, `amber-100`, …)
  and arbitrary hex colors (`text-[#b91c1c]`). Map status to tokens instead:
  success → `border-success/30 bg-success/10`, danger →
  `border-destructive/30 bg-destructive/10`, warning tint →
  `border-warning/40 bg-warning/15`.
- Per-component CSS files and `<style>` blocks in SFCs (see §5 — the Bun
  Svelte plugin compiles `css: "external"` and **discards** the CSS, so
  component styles silently vanish). Global keyframes/classes belong in
  `src/client/styles.css` only (`.beui-*`).

Prefer token utilities over `dark:` overrides; the `dark:` variant exists for
rare one-offs. Headings: `text-2xl font-semibold tracking-tight text-foreground`;
secondary text: `text-muted-foreground`.

Links: there is **no global `a:hover` underline** (legacy boilerplate rule,
removed). Interactive rows/buttons/nav never underline — hover is background
(`hover:bg-muted`) and color only, with a **pointer cursor** (base layer
mirrors be-ui globals: `button:not(:disabled)… { cursor: pointer }`;
`MENU_ITEM_CLASS` deliberately deviates from upstream's `cursor-default`
to `cursor-pointer`). Inline text links (auth footers, "Forgot
your password?") opt in explicitly:
`font-medium text-foreground underline-offset-4 hover:underline`.

## 2. Component inventory (`src/client/components/ui/`)

Merge helper: `cn(...inputs)` from `./utils` (clsx + tailwind-merge). Every
component takes a `class` prop merged **last**, so consumer overrides win
conflicts (`class="w-full"`, `rounded-full`, `h-9 w-9`).

Svelte idioms used throughout: props via `$props()` (`$bindable()` for
two-way values), snippets (`{#snippet}` / `{@render}`) instead of slots,
`onMount` for anything touching `window` (SSR renders first), `$state` /
`$derived` / `$effect` for reactive state. Match the stock files' style:
2-space indent, single quotes in scripts.

### Button / ButtonLink

`variant`: `primary | secondary | ghost | outline` (default `primary`);
`size`: `sm | md | lg | icon` (default `md`, pill `rounded-full`).
`pressScale` (default `0.97`, CSSOM-applied on pointerdown; reduced-motion
gated), `ripple` (default off), `type`, `disabled`. Extra props (`onclick`,
`aria-*`, …) spread onto the root element via `{...rest}`.

```svelte
<Button type="submit" class="w-full" disabled={form.processing}>
  {form.processing ? 'Signing in…' : 'Sign in'}
</Button>
<Button variant="ghost" size="icon" aria-label="Open navigation">…</Button>
<ButtonLink variant="secondary" class="w-full" href="/auth/google">Log in with Google</ButtonLink>
```

`ButtonLink` renders a plain `<a>` (full load). For in-app Inertia navigation
keep `<Link>` and style it with the shared class map instead:

```svelte
<Link href="/admin?page=2" class={buttonClasses('ghost', 'md')}>Next</Link>
<!-- buttonClasses from "../components/ui/button" -->
```

### Input + Field

`Field` (`src/client/components/Field.svelte`) is the form API: label + beUI
`Input` (pill `h-11`, focused/error rings, error shake, success check) +
reserved error space off by default + optional `hint`. Wire with `bind:value`:

```svelte
<Field id="email" label="Email" type="email" name="email" autocomplete="email"
  error={form.errors.email} bind:value={form.email}
  onchange={() => form.clearErrors('email')} />
<Field id="password" label="Password" type="password" name="password"
  autocomplete="new-password" hint="At least 8 characters."
  error={form.errors.password} bind:value={form.password} />
```

- `Input` (`ui/Input.svelte`) directly: `label`, `value` (`bind:value`),
  `error` (string shows message, boolean only styles + shakes), `success`
  (check draw replaces right icon), `disabled`, `leftIcon`/`rightIcon`
  snippets, `classNames` per-part overrides, `onchange` forwarded to the
  native input (that's how `clearErrors` works).
- **`reserveErrorLine`**: the error line always occupies 16px (`min-h-4`),
  which inflates every field gap by a blank line even when valid. Leave it
  **off** (default) except where validation layout-shift truly matters.
  Field rhythm is: label → 6px → field, then `mb-4` (16px) to the next label.
- Without an explicit `id`, `Input` generates one client-only in `onMount`
  (SSR-safe). `Field` always passes an explicit `id`.

### Card family

`Card` (`variant`: `outlined | muted`; `size`: `default | compact`;
`selected`), parts: `CardHeader`, `CardTitle` (`as`: `div|h2|h3|h4`),
`CardDescription`, `CardAction`, `CardContent`, `CardFooter`. Size flows via
context (`ui/card.ts`); every part pads itself inline.

```svelte
<Card>
  <CardHeader><CardTitle as="h2">Users</CardTitle></CardHeader>
  <CardContent>…table…</CardContent>
</Card>
<Card size="compact"><CardContent>…stat…</CardContent></Card>
```

### Badge / Alert / Avatar

- `Badge`: `status` (`neutral|info|success|warning|danger|loading`),
  `size` (`sm|md`), `showIcon`, `pulse` (default on while loading), `icon`
  snippet. Note: upstream success/warning hardcode emerald/amber; here they are
  token-mapped (§1) — keep it that way.
  `<Badge status="warning" size="sm" showIcon={false} class="capitalize">{role}</Badge>`
- `Alert`: `variant` (`default|info|success|warning|destructive`), `title`,
  `dismissible` (+ `dismissLabel`), `ondismiss` callback, `icon` snippet,
  children snippet = content. Role is `alert` for warning/destructive,
  `status` otherwise. Use for form notices:
  `<Alert variant="success" dismissible class="mb-4">{notice}</Alert>`
- `Avatar`: `src` (falls back to name initials), `name`, `size`
  (`sm|md|lg`), `alt` (default `""`).
  `<Avatar src={user.avatarUrl ?? undefined} name={user.name} class="h-9 w-9 text-xs" />`

### DropdownMenu

Simplified beUI menu (panel surface upstream-verbatim; no portal, collision
flipping, keyboard navigation, or gliding highlight — rows use
`hover:bg-muted`). The `trigger` snippet receives `{ open, toggle, close }`
as a single object parameter; the default (`children`) snippet receives
`{ close }`. Items are plain `<Link>`/`<button>` with `MENU_ITEM_CLASS` from
`ui/menu.ts`:

```svelte
<DropdownMenu side="top" class="w-60">
  {#snippet trigger({ open, toggle })}
    <button type="button" aria-haspopup="menu" aria-expanded={open} onclick={toggle}>…</button>
  {/snippet}
  {#snippet children({ close })}
    <Link class={`${MENU_ITEM_CLASS} hover:bg-muted`} href="/profile" onclick={() => close()}>Profile</Link>
    <button type="button" class={`${MENU_ITEM_CLASS} text-destructive hover:bg-destructive/10`} onclick={close}>Log out</button>
  {/snippet}
</DropdownMenu>
```

Dismisses on outside press and Escape. For complex menus (submenus,
typeahead, roving focus) go back to the be-ui React source and port
deliberately — don't fake it with ad-hoc divs.

### CommandPalette

`CommandPalette` (`ui/CommandPalette.svelte`): `bind:open`, `items`
(`{ id, label, group?, icon?, hint?, badge?, onSelect }`, icon keys
`dashboard | profile | admin | logout`), `shortcut` (default `"k"`, toggles
with ⌘/Ctrl), `placeholder`, `emptyMessage`. Grouped rows with active tint,
`↑↓`/`↵` keyboard navigation, Escape/backdrop dismiss, scroll lock,
autofocus. Simplified vs upstream: no row virtualization (fine for
handfuls of items), no recents, substring filtering — see file header.

```svelte
<CommandPalette bind:open={paletteOpen} items={paletteItems} />
```

### ThemeToggle

`ThemeToggle` (`ui/ThemeToggle.svelte`): `bind:modelValue` theme
(`"light" | "dark"`, owned by the parent/Layout), `variant` (`rectangle |
circle | circle-blur | blinds`, default `rectangle`), `start` (`top-left |
top-right | bottom-left | bottom-right | center | bottom-up`, default
`bottom-up`), `iconClass`, `labels` (`switchToLight` / `switchToDark`
accessible names — the label always names the *target* mode). Clicking
reveals the new theme through a View Transition (clip/mask animation); the
VT CSS is static in `src/client/tailwind.css`
(`html[data-beui-vt="…"]` selectors), the parent applies the theme inside
the transition callback. Reduced motion or no `startViewTransition`
support falls back to an instant toggle.

```svelte
<ThemeToggle bind:modelValue={theme} variant="circle" start="top-right"
  class="rounded-full border border-border bg-card p-2 text-foreground transition-colors hover:bg-muted"
  iconClass="size-4" />
```

### ToastStack + useToastStack

Simplified beUI toast stack (`ui/ToastStack.svelte` +
`ui/use-toast-stack.svelte.ts`, types in `ui/toast-types.ts` +
`use-toast-stack.svelte.d.ts` — the runtime stays annotation-free JS,
see §5): state via `useToastStack({ defaultDuration: 4200, limit: 5 })`
→ `{ toasts, showToast, dismissToast, pause, resume }`; rows mirror
upstream `toast-body` (status chip, title/description, action, close).
Deviations: independent stacked cards (no morphing island pill/swipe/count
chip), enter animation only (`.beui-toast-in`), instant unmount on dismiss.
Pause-on-hover/focus holds the countdown (remaining-time tracking).

```ts
showToast({ status: 'success', title: 'Done', description: msg })
```
```svelte
<ToastStack {toasts} ondismiss={dismissToast} onpause={pause} onresume={resume} />
```

Server flash mapping (in `Layout.svelte`, deduped once per payload):
success → `{ status: 'success', title: 'Done', description: flash.success }`,
error → `{ status: 'error', title: 'Something went wrong', description: flash.error }`.
Header bell fires `{ status: 'info', title: 'No new notifications', description: "You're all caught up." }`
(there is no notifications backend in this template — the bell is the demo
trigger, same as dulak-beui).

### Responsive / mobile UX (mandatory, not polish)

Most traffic is mobile. Every UI change must work thumb-first at
360–390px wide before desktop is considered — verify per §6, don't
just resize the browser at the end:

- Mobile-first structure: the base layout serves small screens;
  `sm:`/`md:`/`lg:` enhance. Never squeeze a desktop layout down and
  call it responsive.
- Touch targets: primary actions and nav rows are ≥40px tall (Button
  `md` is `h-10`; custom rows use `min-h-10`/`min-h-11`), with ≥8px gaps
  between adjacent targets. Icon-only buttons keep a ≥36px hit area.
- No hover-only functionality: anything revealed or triggered by hover
  (collapsed-rail tooltips, rail strip, dropdown affordances) needs a
  tap/focus equivalent — header trigger for the rail, `title` +
  `aria-label` on collapsed nav items, `focus-visible` styles everywhere.
- Text inputs are 16px on touch (`text-base`; `sm:text-sm` only where a
  compact desktop size is intentional) so iOS Safari doesn't zoom on
  focus. `Input` already does this; palette search included.
- Fixed/bottom UI respects safe-area insets (`env(safe-area-inset-bottom)`
  padding/offsets) so toasts and drawer footers clear the home indicator.
- Tables wrap in `overflow-x-auto` inside their Card — horizontal scroll
  on mobile, never squeezed or silently hidden columns.
- Sidebar is a drawer sheet on mobile (never the icon rail), with the
  header trigger always reachable. Dialogs/palettes inset from the
  viewport edges (`inset-x-4`) and fit 360px wide.
- Forms stay single-column with visible labels (never placeholder-only)
  and full-width primary submits where the pattern already has them.

## 3. Composition patterns already in the template

- **Auth pages** (`AuthLayout` + page): centered `Card` (`rounded-3xl bg-card
  shadow-xl`, Brand in `CardHeader`), `Field` form, full-width submit
  `Button`, `ButtonLink variant="secondary"` for Google, `Alert` for
  notice/status, footer switch link (`text-muted-foreground text-sm`).
- **App shell** (`Layout.svelte`): collapsible sidebar — expanded `16rem`,
  icon rail `4.25rem` (desktop), mobile sheet `18rem`. Toggle it with the
  header trigger (PanelLeft), the edge rail strip, or `⌘B`/`Ctrl+B`;
  state is **not persisted** (upstream `defaultOpen=true` resets on
  reload — keep in-memory). Collapsed visuals are driven by `data-state`
  on the aside + `group-data-[state=collapsed]/sidebar:*` (labels
  fade/hide, brand wordmark and footer name hide, nav icons center with
  `title`/`aria-label` tooltips, group label fades). Active pill is static
  `bg-muted` (upstream glides a shared-layout pill). Motion: `.beui-sidebar`
  in `styles.css` transitions `width` 300ms + `translate` 360ms on the
  drawer easing (Tailwind v4 translate utilities animate the CSS
  `translate` property, not `transform` — transition the right property
  or mobile snaps); the backdrop fades out in step while the sheet slides
  away. Header: trigger + divider + active label, pill search button
  opening `CommandPalette` (`⌘K`), notifications bell + `ThemeToggle`, guest
  `ButtonLink`s. Server flash becomes toasts (see ToastStack below);
  the bell fires the demo info toast ("No new notifications").
- **Tables**: inside `Card > CardContent`; header cells
  `text-xs uppercase tracking-wider text-muted-foreground border-b`, rows
  `hover:bg-muted`, role/status via `Badge`, pagination via
  `<Link class={buttonClasses('ghost', 'md')}>` (disabled state:
  `buttonClasses('ghost', 'md', false, 'pointer-events-none opacity-35')`
  on a `<span aria-disabled="true">`).

## 4. Porting a new be-ui component to Svelte

1. Read the upstream source first (repo `components/motion/<name>.tsx`, or
   `https://beui.dev/r/<slug>.md`). Copy its class maps **verbatim** into
   `ui/<name>.ts` (shared maps) or the SFC consts — visual parity depends on
   exact strings, including odd no-ops (e.g. Button `secondary`). If the Vue
   template already ported it, start from that port's class maps/behaviour.
2. Replace `motion/react` mechanisms with CSS:
   - transitions use the `--ease-out` token
     (`var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1))` fallback),
   - keyframe animations go in `src/client/styles.css` under a `.beui-*`
     class (see `.beui-input-shake`, `.beui-badge-pulse`) — **never**
     `<style>` in the SFC: the Bun Svelte plugin compiles with
     `css: "external"` and discards the CSS, so component styles silently
     vanish (and **never** `:style`-equivalent SSR'd style attributes —
     CSP, §5).
3. Merge consumer classes with `cn()` (`ui/utils.ts`), consumer `class` last.
4. No icon dependency exists in this template: copy lucide path data into
   inline `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
   stroke-width="2" …aria-hidden="true">`.
5. Reduced motion: use the shared `useReducedMotion()` runes composable
   (`ui/use-reduced-motion.svelte.ts` — SSR-safe, live-updated, the
   equivalent of be-ui's hook) to gate JS animations, plus matching
   `@media` rules in `styles.css`. Never touch `window` during
   setup/render (components SSR-render first) — use `onMount`.
6. Svelte idioms: `$props()` for props (`$bindable()` for two-way values),
   snippets (`{#snippet}`/`{@render}`) for slots/children, `$state` /
   `$derived` / `$effect` for reactive state, `bind:` for bindings,
   callback props (`onclick`, `ondismiss`, …) instead of event dispatchers.
   Rune modules (`*.svelte.ts`) for shared reactive logic — the plugin
   compiles them via `compileModule`.
7. Document every deviation (layoutId/AnimatePresence/springs you replaced,
   hardcoded upstream palettes you tokenized) in the file header comment.
8. Wire into the page/shell and verify (§6). If the component needs
   portal positioning, roving tabindex, or virtualization, say so and port
   that machinery deliberately instead of substituting a lookalike.

## 5. Dulak Svelte hard constraints

- **Dev server only via the lifecycle manager**: `bun run dev:background`,
  `dev:status`, `dev:logs`, `dev:stop`. Never `bun run start` or raw
  `bun --watch` as an agent. Don't restart after editing `src/` — watch
  rebuilds; wait and confirm with `dev:status`.
- `src/client/app.ts` already mounts/hydrates correctly (`mount`/`hydrate`
  in setup — unlike the Vue template, no fix needed there; don't regress it).
- **CSP** (`style-src 'self' 'nonce-…'`) blocks SSR'd `style=` attributes
  and injected `<style>`: no style attributes that render on the server,
  no runtime style-element injection (ThemeToggle's VT CSS is static in
  `tailwind.css` for this reason). Use classes; apply dynamic transforms
  via CSSOM in handlers (`el.style.transform = …`, allowed and
  browser-verified); client-only nodes (`{#if}` after interaction, e.g.
  the avatar upload progress `style:width`) may use inline styles.
- SSR-safety: no `window`/`document`/`localStorage` at setup/render top
  level. Use `onMount`/`$effect` (see Layout theme, `Input` ids).
- Rune modules (`*.svelte.ts`) must be **annotation-free JS**: the Bun
  plugin runs `compileModule` without a TS transform, so any type
  annotation fails the build parse. Write handlers inline for contextual
  typing instead (see `ui/use-reduced-motion.svelte.ts`).
- Forms: `useForm` + `<form onsubmit={...}>` with `e.preventDefault()`
  (stock submit pattern); errors clear on change via `Field`'s forwarded
  `onchange`. Server rules (routes, SQL in `db.ts`, validation) stay as
  in `AGENTS.md` — UI work doesn't change them.
- Accessibility: real `<button>`/`<a>`/`<Link>` elements (never div-button
  hybrids), `aria-label` on icon-only buttons, labels tied via `Field`'s
  `for`, visible `focus-visible` rings, `role="alert"` only where it
  belongs (Alert standardises this).

## 6. Verify before calling UI work done

```bash
bun run typecheck && bun run build && bun run lint && bun run test
```

(`typecheck` is `svelte-check`.) Then in the browser (via the
lifecycle-manager URL, after `dev:status` shows a fresh build): console
must be clean (a `422` resource log after a failed validation POST is
expected, not an error), screenshot every touched page (light + dark via
the theme toggle), exercise the flow end-to-end (register a fresh account
→ dashboard, login, logout, collapse/expand sidebar + `⌘B`, palette
`⌘K` filter + Enter, mobile drawer at ~390px), and check that spacing
rhythm is label→field 6px / field→next-label 16px (no blank reserved lines).
Mobile pass (mandatory, alongside the desktop pass above): resize to
390×844 and tap the primary flow end-to-end (drawer open/close, palette
filter + Enter, toast visible and dismissible), confirm no horizontal
overflow (`document.documentElement.scrollWidth <= window.innerWidth`),
inputs don't trigger iOS zoom (font-size ≥16px on touch), and toasts /
drawer footer clear the safe-area inset. Screenshot mobile next to
desktop before calling the work done.
