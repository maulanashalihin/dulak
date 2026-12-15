---
name: beui-vue
description: Build or edit any UI in this Dulak Vue 3 + Inertia + Tailwind v4 template with beUI tokens and the pilot beUI Vue primitives in src/client/components/ui/. Use for pages, auth forms, layouts, cards, tables, menus, badges, alerts, and porting a needed be-ui (beui.dev) component to Vue on the fly per use case (no completed Vue port catalog exists), so generated apps keep one consistent beUI visual language (tokens, pill controls, cards) instead of inventing a parallel style.
---

# beUI Vue — Dulak's UI design system

This template's UI follows beUI ([beui.dev](https://beui.dev)): beUI's
verbatim theme tokens plus a small pilot set of hand-ported Vue primitives in
`src/client/components/ui/` (class maps copied verbatim from the React
source, animation adapted to CSS). There is **no completed Vue port
catalog** — when a use case needs a beUI component that is not already in
`ui/`, port that one component on the fly from beui.dev per §4 instead of
inventing a lookalike, and don't bulk-port the catalog in advance. There is
exactly one design system here.
Everything visual — new pages, edits, generated features — must be composed
from the tokens and components below. Never invent a parallel palette, spacing
system, or one-off component CSS.

Upstream React source of truth: `be-ui` repo `components/motion/*.tsx`
(docs: `https://beui.dev/r/<slug>.md`). Read it before porting (see §4).

## 1. Tokens (non-negotiable)

Tokens live in `src/client/styles.css` (beUI theme, verbatim from
`https://beui.dev/theme.css`) and are bridged to Tailwind v4 utilities via
`@theme inline` in `src/client/tailwind.css`. Dark mode is `[data-theme="dark"]`
+ `.dark` on `<html>` (set by `themeBoot` in `src/server/inertia.ts` and the
Layout theme watch) — utilities switch automatically via `var()`.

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
- Component CSS files / `<style>` blocks in SFCs (see §5). Global keyframes and
  `.beui-*` classes belong in `src/client/styles.css` only.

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

This inventory is the pilot set only. If a use case needs a component not
listed here, port it from beui.dev on the fly (§4) — don't substitute a
custom lookalike widget.

### Button / ButtonLink

`variant`: `primary | secondary | ghost | outline` (default `primary`);
`size`: `sm | md | lg | icon` (default `md`, pill `rounded-full`).
`pressScale` (default `0.97`, CSSOM-applied on pointerdown; reduced-motion
gated), `ripple` (default off), `type`, `disabled`.

```vue
<Button type="submit" class="w-full" :disabled="form.processing">
  {{ form.processing ? "Signing in…" : "Sign in" }}
</Button>
<Button variant="ghost" size="icon" aria-label="Open navigation">…</Button>
<ButtonLink variant="secondary" class="w-full" href="/auth/google">Log in with Google</ButtonLink>
```

`ButtonLink` renders a plain `<a>` (full load). For in-app Inertia navigation
keep `<Link>` and style it with the shared class map instead:

```vue
<Link href="/admin?page=2" :class="buttonClasses('ghost', 'md')">Next</Link>
<!-- buttonClasses from "../components/ui/button" -->
```

### Input + Field

`Field` (`src/client/components/Field.vue`) is the form API: label + beUI
`Input` (pill `h-11`, focused/error rings, error shake, success check) +
reserved error space off by default + optional `hint`. Wire with `v-model`:

```vue
<Field id="email" label="Email" type="email" name="email" autocomplete="email"
  :error="form.errors.email" :model-value="form.email"
  @update:model-value="form.email = $event"
  @change="form.clearErrors('email')" />
<Field id="password" label="Password" type="password" name="password"
  autocomplete="new-password" hint="At least 8 characters."
  :error="form.errors.password" :model-value="form.password"
  @update:model-value="form.password = $event" />
```

- `Input` (`ui/Input.vue`) directly: `label`, `error` (string shows message,
  boolean only styles + shakes), `success` (check draw replaces right icon),
  `disabled`, slots `#leftIcon` / `#rightIcon`, `classNames` per-part overrides.
- **`reserveErrorLine`**: the error line always occupies 16px (`min-h-4`),
  which inflates every field gap by a blank line even when valid. Leave it
  **off** (default) except where validation layout-shift truly matters.
  Field rhythm is: label → 6px → field, then `mb-4` (16px) to the next label.
- `@change` listeners fall through `Field → Input` root and receive native
  bubbled change events from the `<input>` — that's how `clearErrors` works.

### Card family

`Card` (`variant`: `outlined | muted`; `size`: `default | compact`;
`selected`), parts: `CardHeader`, `CardTitle` (`as`: `div|h2|h3|h4`),
`CardDescription`, `CardAction`, `CardContent`, `CardFooter`. Size flows via
provide/inject (`ui/card.ts`); every part pads itself inline.

```vue
<Card>
  <CardHeader><CardTitle as="h2">Users</CardTitle></CardHeader>
  <CardContent>…table…</CardContent>
</Card>
<Card size="compact"><CardContent>…stat…</CardContent></Card>
```

### Badge / Alert / Avatar

- `Badge`: `status` (`neutral|info|success|warning|danger|loading`),
  `size` (`sm|md`), `showIcon`, `pulse` (default on while loading), `#icon`
  slot. Note: upstream success/warning hardcode emerald/amber; here they are
  token-mapped (§1) — keep it that way.
  `<Badge status="warning" size="sm" :show-icon="false" class="capitalize">{{ role }}</Badge>`
- `Alert`: `variant` (`default|info|success|warning|destructive`), `title`,
  `dismissible` (+ `dismissLabel`), `#icon` slot, default slot = content.
  Role is `alert` for warning/destructive, `status` otherwise.
  Use for form notices:
  `<Alert variant="success" dismissible class="mb-4">{{ notice }}</Alert>`
- `Avatar`: `src` (falls back to name initials), `name`, `size`
  (`sm|md|lg`), `alt` (default `""`).
  `<Avatar :src="user.avatarUrl ?? undefined" :name="user.name" class="h-9 w-9 text-xs" />`

### DropdownMenu

Simplified beUI menu (panel surface upstream-verbatim; no portal, collision
flipping, keyboard navigation, or gliding highlight — rows use
`hover:bg-muted`). Trigger/content are scoped slots; items are plain
`<Link>`/`<button>` with `MENU_ITEM_CLASS` from `ui/menu.ts`:

```vue
<DropdownMenu side="top" class="w-60">
  <template #trigger="{ open, toggle }">
    <button type="button" aria-haspopup="menu" :aria-expanded="open" @click="toggle">…</button>
  </template>
  <template #default="{ close }">
    <div class="px-3 pt-2 pb-1.5">…name/email…</div>
    <hr class="-mx-2 my-1 h-px border-0 bg-border" />
    <Link :class="MENU_ITEM_CLASS" href="/profile" @click="close()">Profile</Link>
    <button type="button" :class="`${MENU_ITEM_CLASS} text-destructive hover:bg-destructive/10`" @click="close">Log out</button>
  </template>
</DropdownMenu>
```

Dismisses on outside press and Escape. For complex menus (submenus,
typeahead, roving focus) go back to the be-ui React source and port
deliberately — don't fake it with ad-hoc divs.

### ThemeToggle

`ThemeToggle` (`ui/ThemeToggle.vue`): `v-model` theme (`"light" | "dark"`,
owned by the parent/Layout), `variant` (`rectangle | circle | circle-blur |
blinds`, default `rectangle`), `start` (`top-left | top-right |
bottom-left | bottom-right | center | bottom-up`, default `bottom-up`),
`iconClass`, `labels` (`switchToLight` / `switchToDark` accessible names —
the label always names the *target* mode). Clicking reveals the new theme
through a View Transition (clip/mask animation); the VT CSS is static in
`src/client/tailwind.css` (`html[data-beui-vt="…"]` selectors), the parent
applies the theme inside the transition callback. Reduced motion or no
`startViewTransition` support falls back to an instant toggle.

```vue
<ThemeToggle v-model="theme" variant="circle" start="top-right"
  class="rounded-full border border-border bg-card p-2 text-foreground transition-colors hover:bg-muted"
  icon-class="size-4" />
```

### CommandPalette

`CommandPalette` (`ui/CommandPalette.vue`): `v-model` open state, `items`
(`{ id, label, group?, icon?, hint?, badge?, onSelect }`, icon keys
`dashboard | profile | admin | logout`), `shortcut` (default `"k"`, toggles
with ⌘/Ctrl), `placeholder`, `emptyMessage`. Grouped rows with active tint,
`↑↓`/`↵` keyboard navigation, Escape/backdrop dismiss, scroll lock,
autofocus. Simplified vs upstream: no row virtualization (fine for
handfuls of items), no recents, substring filtering — see file header.

```vue
<CommandPalette v-model="paletteOpen" :items="paletteItems" />
```

### ToastStack + useToastStack

Simplified beUI toast stack (`ui/ToastStack.vue` + `ui/use-toast-stack.ts`):
state via `useToastStack({ defaultDuration: 4200, limit: 5 })` →
`{ toasts, showToast, dismissToast, pause, resume }`; rows mirror upstream
`toast-body` (status chip, title/description, action, close). Deviations:
independent stacked cards (no morphing island pill/swipe/count chip),
enter animation only (`.beui-toast-in`), instant unmount on dismiss.
Pause-on-hover/focus holds the countdown (remaining-time tracking).

```ts
showToast({ status: 'success', title: 'Done', description: msg })
```
```vue
<ToastStack :toasts="toasts" @dismiss="dismissToast" @pause="pause" @resume="resume" />
```

Server flash mapping (in `Layout.vue`, deduped once per payload):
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
- **App shell** (`Layout.vue`): collapsible sidebar — expanded `16rem`,
  icon rail `4.25rem` (desktop), mobile sheet `18rem`. Toggle it with the
  header trigger (PanelLeft), the edge rail strip, or `⌘B`/`Ctrl+B`;
  state is **not persisted** (upstream `defaultOpen=true` resets on
  reload — keep in-memory). Motion: `.beui-sidebar` in `styles.css`
  transitions `width` 300ms + `translate` 360ms on the drawer easing
  (Tailwind v4 translate utilities animate the CSS `translate` property,
  not `transform` — transition the right property or mobile snaps);
  the backdrop fades out in step while the sheet slides away. Collapsed visuals are driven by
  `data-state` on the aside + `group-data-[state=collapsed]/sidebar:*`
  (labels fade/hide, brand wordmark and footer name hide, nav icons
  center with `title`/`aria-label` tooltips, group label fades).
  Active pill is static `bg-muted` (upstream glides a shared-layout pill).
  Header: trigger + divider + active label, pill search button opening
  `CommandPalette` (`⌘K`), notifications bell + `ThemeToggle`, guest
  `ButtonLink`s. Server flash becomes toasts (see ToastStack below);
  the bell fires the demo info toast ("No new notifications").
- **Tables**: inside `Card > CardContent`; header cells
  `text-xs uppercase tracking-wider text-muted-foreground border-b`, rows
  `hover:bg-muted`, role/status via `Badge`, pagination via
  `<Link :class="buttonClasses('ghost', 'md')">` (disabled state:
  `buttonClasses('ghost', 'md', false, 'pointer-events-none opacity-35')`
  on a `<span aria-disabled="true">`).

## 4. Porting a new be-ui component to Vue

Port on demand: the trigger is a concrete use case needing a component that
`ui/` doesn't have yet. Port only that component (plus its direct
dependencies), verify it (§6), and stop — never bulk-port the upstream
catalog speculatively.

0. Discover the right slug first: fetch `https://beui.dev/r` (live index of
   `install_slugs` + `variants`) and resolve lookalikes via the origin beUI
   skill's picker (`starc007/ui-components` `skills/beui/SKILL.md`, or
   `https://beui.dev/docs/ai-agents`). Page names split into variant slugs
   (e.g. `button-base`, `button-stateful`) — different components from the
   pilot `Button`'s `variant` prop.
1. Read the upstream source first (repo `components/motion/<name>.tsx`, or
   `https://beui.dev/r/<slug>.md`). Copy its class maps **verbatim** into
   `ui/<name>.ts` (shared maps) or the SFC consts — visual parity depends on
   exact strings, including odd no-ops (e.g. Button `secondary`).
2. Replace `motion/react` mechanisms with CSS:
   - transitions use the `--ease-out` token
     (`var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1))` fallback); animate
     `transform`/`opacity` only, never layout properties,
   - keyframe animations go in `src/client/styles.css` under a `.beui-*`
     class (see `.beui-input-shake`, `.beui-badge-pulse`) — **never**
     `<style>` in the SFC (the Dulak Vue plugin throws) and **never**
     `:style` bindings that SSR-render (CSP, §5).
3. Merge consumer classes with `cn()` (`ui/utils.ts`), consumer `class` last.
4. No icon dependency exists in this template: copy lucide path data into
   inline `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
   stroke-width="2" …aria-hidden="true">`.
5. Reduced motion: use the shared `useReducedMotion()` composable
   (`ui/use-reduced-motion.ts` — SSR-safe, live-updated, the equivalent of
   be-ui's hook) to gate JS animations, plus matching `@media` rules in
   `styles.css`. Never touch `window` during setup/render (components
   SSR-render first).
6. Document every deviation (layoutId/AnimatePresence/springs you replaced,
   hardcoded upstream palettes you tokenized) in the file header comment.
7. Register usage in the page/shell and verify (§6). If the component needs
   portal positioning, roving tabindex, or virtualization, say so and port
   that machinery deliberately instead of substituting a lookalike.

## 5. Dulak Vue hard constraints

- **Dev server only via the lifecycle manager**: `bun run dev:background`,
  `dev:status`, `dev:logs`, `dev:stop`. Never `bun run start` or raw
  `bun --watch` as an agent. Don't restart after editing `src/` — watch
  rebuilds; wait and confirm with `dev:status`.
- `src/client/app.ts` setup **must** call `app.mount(el)`: Inertia v3's
  adapter does not mount custom-setup apps (fixed bug — without it nothing
  hydrates and forms submit natively). Don't remove it.
- **CSP** (`style-src 'self' 'nonce-…'`) blocks SSR'd `style=` attributes
  and injected `<style>`: no `:style` bindings that render on the server,
  no runtime style-element injection. Use classes; apply dynamic transforms
  via CSSOM in handlers (`el.style.transform = …`, allowed and browser-
  verified). Client-only nodes (`v-if` after interaction, e.g. the avatar
  upload progress width) may use `:style`.
- SSR-safety: no `window`/`document`/`localStorage` at setup/render top
  level. Use `onMounted`/`watch` (see Layout theme, `Input` reduced-motion).
- Forms: `useForm` + `<form @submit.prevent="…">`; errors clear on change
  via `Field` `@change` fallthrough. Server rules (routes, SQL in `db.ts`,
  validation) stay as in `AGENTS.md` — UI work doesn't change them.
- Accessibility: real `<button>`/`<a>`/`<Link>` elements (never div-button
  hybrids), `aria-label` on icon-only buttons, labels tied via `Field`'s
  `htmlFor`, visible `focus-visible` rings, `role="alert"` only where it
  belongs (Alert standardises this).

## 6. Verify before calling UI work done

```bash
bun run typecheck && bun run build && bun run lint && bun run test
```

Then in the browser (via the lifecycle-manager URL, after `dev:status`
shows a fresh build): console must be clean (a `422` resource log after a
failed validation POST is expected, not an error), screenshot every touched
page (light + dark via the theme toggle), exercise the flow end-to-end
(register a fresh account → dashboard, login, logout, mobile drawer at
~390px, press a Button and confirm the scale), and check that spacing
rhythm is label→field 6px / field→next-label 16px (no blank reserved lines).
Mobile pass (mandatory, alongside the desktop pass above): resize to
390×844 and tap the primary flow end-to-end (drawer open/close, palette
filter + Enter, toast visible and dismissible), confirm no horizontal
overflow (`document.documentElement.scrollWidth <= window.innerWidth`),
inputs don't trigger iOS zoom (font-size ≥16px on touch), and toasts /
drawer footer clear the safe-area inset. Screenshot mobile next to
desktop before calling the work done.
