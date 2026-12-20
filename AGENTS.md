# AGENTS.md

Guidelines for AI coding agents working on this repository. Read this before
writing, moving, or restructuring code. The README documents features in
depth; this file exists to keep new code structurally consistent — previous
contributions broke the architecture by inventing their own layout.

## Stack

- **Bun >= 1.4** — runtime, bundler, and test runner.
- **Hono 5.x** (HTTP). Stable, runtime-agnostic; served via `Bun.serve` with
  `app.fetch` (Bun hands the server to fetch as its 2nd arg → `c.env`).
- **bun:sqlite** — synchronous, zero-ORM. Schema lives in `migrations/`
  (versioned SQL applied at startup, see `migrations.ts`).
- **Inertia v3 + Svelte 5** — in-process SSR; page registry in
  `src/client/pages.ts` with explicit imports.
- **Tailwind CSS v4 + beUI tokens** — utility classes in components;
  `@tailwindcss/cli` as a pre-build step (no PostCSS). Design tokens are
  beUI's verbatim (`https://beui.dev/theme.css`) in `src/client/styles.css`,
  bridged to Tailwind via `@theme inline` in `src/client/tailwind.css`
  (see README "Styling").

## Layout

```
src/
├── index.ts                # entry: build assets (dev), Bun.serve, graceful shutdown
├── server/
│   ├── app.ts              # composition: middleware order, onError, notFound, routes
│   ├── config.ts           # validated env config (fails fast at startup)
│   ├── db.ts               # bun:sqlite: connection + ALL prepared statements
│   ├── migrations.ts       # SQL migration runner
│   ├── auth.ts             # argon2id, sessions, flash, cookies, guards
│   ├── inertia.ts          # Inertia v3 server adapter (framework-light)
│   ├── inertia-middleware.ts # per-request session resolve → c.var (AppEnv)
│   ├── validation.ts       # TypeBox JSON validation → ValidationFailed (422)
│   ├── mailer.ts           # mail drivers: log / resend / mailtrap
│   ├── rate-limit.ts       # in-memory fixed-window rate limiter
│   ├── logger.ts           # batched request logging + x-request-id
│   ├── compress.ts         # gzip compression (node:zlib, not CompressionStream)
│   ├── cache.ts            # CDN cache middleware: cacheablePublic + noStore
│   ├── security.ts         # CSRF origin check + hardening headers (hono/secure-headers)
│   ├── metrics.ts          # in-memory Prometheus metrics + /metrics endpoint
│   ├── url.ts              # defensive request-URL parsing
│   ├── assets.ts           # Bun.build pipeline + manifest + static serving
│   ├── tus-protocol.ts     # tus v1 protocol constants & helpers
│   ├── tus-storage.ts      # tus upload bytes on disk
│   └── routes/
│       ├── api.routes.ts          # /api/session (user identity for public pages)
│       ├── auth.routes.ts         # /login /register /logout /forgot-password /reset-password (GET+POST)
│       ├── google-oauth.routes.ts # /auth/google, /auth/google/callback
│       ├── pages.routes.ts        # app-shell pages: / (public cacheable), /dashboard, /admin
│       ├── profile.routes.ts      # /profile page + /profile/avatar
│       └── uploads.routes.ts      # /uploads* (tus protocol)
├── client/                 # React + Inertia (pages/, components/, styles.css)
├── shared/                 # types.ts, inertia.d.ts (client+server shared)
├── migrations/             # versioned SQL schema files (0001, 0002, …)
└── tests/                  # bun:test E2E suite (in-memory DB)
```

## Hard rules

1. **Routes live in `src/server/routes/<feature>.routes.ts`, handlers inline,
   one file per URL.** Route-specific handler logic stays in the route file
   (see `auth.routes.ts`, `uploads.routes.ts`); never create a `routes.ts`
   inside a feature folder. The feature name is derived from the URL, and
   every URL is defined in exactly one file — GET renders and POST actions
   live together (see "Route conventions" below).

2. **`src/server/` is flat except `routes/`. No feature subfolders.**
   Shared or transport-independent logic becomes a single flat module
   (`auth.ts`, `security.ts`, `mailer.ts`, `rate-limit.ts`, `tus-protocol.ts`,
   `tus-storage.ts`). Extract a module only when logic is reused across
   routes or independent of Hono's context — not just to slim a file.

3. **All SQL lives in `db.ts`** as prepared statements created at module
   load (`db.query(...)`). Schema changes are new numbered files
   `migrations/000N_*.sql`; never edit an applied migration — and
   register each new file's text import in `src/server/migrations.ts`
   (`MIGRATIONS`, filename order): migrations are embedded in the
   process, not read from disk, so an unregistered file never runs.
   Keep `db.ts`
   a single file — one coherent module reads better than a tree of small
   domain files; reconsider splitting by domain only past ~600–800 lines.

4. **Env is read once, in `config.ts`**, which validates and fails fast.
   Never read `process.env` in other modules. Adding a config key means
   updating `config.ts` and the README env table.

5. **Validation via TypeBox schemas** (`src/server/validation.ts`) at the
   route level; `app.onError` maps `ValidationFailed` to Inertia 422 page
   payloads (`VALIDATION_MESSAGES` in `auth.routes.ts`).

6. **TypeScript**: `strict` + `noUncheckedIndexedAccess` +
   `verbatimModuleSyntax` are on. Type-only imports MUST use `import type`.
   No ORM, no loose `any`; queries are parameterized.

7. **UI is beUI tokens only — no parallel design system.**
   Design tokens are beUI's verbatim (from `https://beui.dev/theme.css`) in
   `src/client/styles.css`, bridged via `@theme inline` in `tailwind.css`.
   Use beUI/shadcn token utilities only (`bg-background`, `bg-card`,
   `text-foreground`, `text-muted-foreground`, `border-border`, `bg-muted`,
   `bg-primary`, `text-primary-foreground`, `text-destructive`,
   `bg-success`, …). The old Dulak tokens (`--bg`, `--surface`, `--text`,
   `--muted`, `--primary-soft`, `--primary-hover`, `bg-surface`,
   `text-muted`, `bg-primary-soft`, `rounded-radius`, `shadow-card`) are
   deleted — do not reintroduce them or hardcoded palette colors
   (emerald/green/red/amber scales). Existing beUI primitives live in
   `src/client/components/ui/`; install new ones per the `beui-svelte`
   skill (copy-paste source from beui-svelte.pages.dev manifests, kept
   at `.agents/skills/beui-svelte/SKILL.md` — upstream beUI Svelte
   install procedure, picker, and API patterns; the full component
   inventory is the docs site's `/llms.txt`). Upstream paths map
   `src/lib/...` → `src/client/components/ui/...` (there is no
   `src/lib` here): keep the relative folder structure and relative
   imports, never `$lib` aliases. The beUI theme is already merged
   across `styles.css` + `tailwind.css` — do not re-append upstream
   `theme.css`. Check `components/ui/` for an existing equivalent
   (Button, Card, Alert, …) before installing, and surface diffs
   instead of overwriting. App CSP (`style-src` nonce) blocks
   runtime-injected `<style>`; components that inject CSS at runtime
   need it moved into `styles.css`/`tailwind.css` as static CSS.
   Before creating or editing UI, follow the `beui-svelte` skill.
   Forms use `useForm` + `<form>` from
   `@inertiajs/svelte` — see
   `.agents/skills/inertia-form-patterns/SKILL.md` for the
   decision rule and examples. Mobile/responsive UX is a requirement,
   not polish: verify touched flows at 390px width before calling UI
   work done.


## Route conventions

- **File = URL namespace.** `/posts*` routes live in `routes/posts.routes.ts`
  with page renders and form actions together. Given a URL, the file name
  follows from its first segment — that is the discoverability contract.
- **`pages.routes.ts` is the app shell only** (/, /dashboard, /admin). New
  feature pages do not go there.
- **Infra endpoints** (`/health`, `/assets/*`) stay in `app.ts`, not route
  files.
- **Exports**: `const <feature>Routes = () => new Hono<AppEnv>()...`, mounted
  via `app.route('/', <feature>Routes())` in `app.ts`. Route factories take
  no arguments — the Inertia adapter is a global middleware on the app, not
  per-route state.

## Upload protocols

Two upload protocols coexist in this boilerplate:

1. **Regular upload (multipart/form-data)** — for files ≤ 100 MB.
   `POST /profile/avatar` accepts a `FormData` with an `avatar` field.
   The image is decoded, resized to 256×256 (`fit: "inside"`), and
   re-encoded to WebP (quality 80) with `Bun.Image` (`import { Image }
   from "bun"` — not the global `Bun.Image`, which is `undefined` in
   server context) before storage. Hono's `formData()` returns `Blob`,
   not `File` — use `instanceof Blob`. Stored via `writeBytes` +
   `insertUpload`, served from `/uploads/<id>` as `image/webp`.

2. **tus protocol v1** at `/uploads` — for resumable chunked uploads of
   files > 100 MB where a plain multipart request would be unreliable.
   Implements creation, creation-with-upload, termination, expiration,
   and checksum extensions. See `tus-protocol.ts`, `tus-storage.ts`,
   and `uploads.routes.ts`.

## CDN cache pattern (public vs auth pages)

The app distinguishes **public pages** (cacheable at the Cloudflare edge)
from **auth pages** (private, never cached). This is the core optimisation
that lets a single Bun process serve high traffic — CF absorbs 90%+ of
reads.

### Public pages

- Rendered with `{ public: true }` in the Inertia adapter: `auth.user` and
  `flash` are omitted from the page props, so the HTML is identical for
  all visitors.
- Wrapped in `cacheablePublic(sMaxAge, swr)` middleware → sets
  `Cache-Control: public, s-maxage=N, stale-while-revalidate=M` on 200
  HTML responses (Inertia XHR excluded).
- SSR runs even for logged-in users (the HTML is user-agnostic).
- User identity is fetched client-side via `GET /api/session` after
  hydration — see `src/client/session.ts` (`useSession()` hook).
- Example: `/` (Home page).

### Auth pages

- Rendered normally (with `auth.user` in Inertia props).
- No `Cache-Control` header set (browser default = no caching). Add
  `noStore` middleware explicitly if needed.
- SSR is skipped for logged-in users (no SEO benefit; ship empty shell).
- User identity comes from Inertia props directly — no `/api/session`
  fetch needed.
- Example: `/dashboard`, `/admin`, `/profile`, `/login`, `/register`.

### SPA responses are version-keyed

Inertia XHR navigations carry `X-Inertia: true` and are excluded from the
public cache header. Their JSON carries the bundle version as `?v=<hash>`
(plus the legacy `?_spa=1` separator — see `app.ts`), so the edge key pins
one generation per entry: a pre-deploy payload can never be served to a new
bundle. The server marks JSON cacheable
(`public, max-age=60, s-maxage=300, swr=600`) only when `?v` equals its own
version; missing/stale `v` and partial reloads (whose subset would poison
the full key) stay `no-store` (see `inertia.ts`). HTML stays edge-cached
(`max-age=0`, always revalidated by browsers). `page.url` and 409 locations
never contain either param.

### When to use which pattern

Use **public** (`{ public: true }` + `cacheablePublic`) for any page that
should be cacheable: landing, content, search, about. The page must not
rely on `auth.user` for its initial render — use `useSession()` instead.

Use **auth** (default Inertia props) for any page behind `requireAuth` or
`requireRole`: dashboard, admin, profile, settings. These pages are
private and always receive user data via Inertia props.

## Hono integration notes (do not "fix")

- Middleware runs in registration order; global `app.use()` middleware must
  precede the routes they cover.
- Middleware/guards MUST call `next()` to continue the chain — returning
  `undefined` without `next()` errors with "Context is not finalized".
- Hono converts HEAD → GET (body stripped, headers kept) but `c.req.method`
  still reports "HEAD"; tus `dispatch` relies on this.
- `c.header()`-queued headers are dropped when a handler returns a custom
  `Response` — cookie helpers append to `c.res.headers` instead.
- The `/*` wildcard produces no named param — derive path segments from
  `c.req.path` (see `uploads.routes.ts`).
- `hono/conninfo`'s ESM build is an empty stub in 4.13 — the rate limiter
  reads the peer IP from `c.env` (the Bun server) instead.
- `@sinclair/typebox` does not pre-register string formats — `email` is
  registered in `validation.ts`; add others there.
- The Web `CompressionStream` API is NOT reliably available in every Bun
  1.3.14 context — compression uses `node:zlib` (`compress.ts`), and any
  future code should avoid relying on Web compression globals.

## Testing

- Run **`bun test --isolate`** (or `bun run test`). NEVER plain `bun test`:
  bun 1.3 runs all test files in one shared process, but each suite sets its
  env in `beforeAll` and calls `db.close()` in `afterAll` as if process-
  isolated. Without `--isolate`, one file's teardown finalizes the next
  file's prepared statements and cached `config` values leak across files.
- New test files must set env (`DATABASE_PATH=:memory:`, `UPLOAD_DIR`, …)
  in `beforeAll` BEFORE importing the app module — mirror
  `tests/app.test.ts` and `tests/tus.test.ts`.
- Suite must stay green: run `bun run typecheck` and
  `bun run test` before finishing. `tsc` only covers `src/` and `scripts/`.

## Dev server

AI agents use the lifecycle manager (`scripts/dev.ts`), not raw `bun --watch`.
Human developers use `bun run dev` (foreground) — agents use `dev:background`.

- **Start:** `bun run dev:background` — runs the server detached in the background,
  lock file at `.dulak/dev.json` (PID, port, URL). The "Server ready"
  output appears when the server is ready — wait for it before testing.
- **Check status:** `bun run dev:status` — checks whether the server is alive, port, PID, last 3
  log lines. Use this after a watch reload to confirm the restart finished.
- **Check logs:** `bun run dev:logs` (last 50 lines) or
  `bun run scripts/dev.ts logs --follow` (tail -f style, blocking).
- **Stop:** `bun run dev:stop` — graceful SIGTERM, fallback SIGKILL, removes
  lock file.
- **Manual restart:** `bun run dev:restart` (stop + background). ONLY when:
  (1) server crash/hang, (2) `.env` edited (env is read at startup, watch
  does not reload env), (3) files outside `src/` edited that are not watched.
- **DO NOT restart** after editing code in `src/` — `bun --watch` already
  auto-restarts. Wait 2-3 seconds, then `bun run dev:status` to confirm.
- **DO NOT use `hub op:start`** — hub-spawned processes do not pick up
  `bun --watch` reloads correctly (stale code keeps running, bugs that are hard
  to debug).
- **If the user already started the server themselves:** leave it alone. Do not stop,
  restart, or start a second one. Use `bun run dev:status`
  to detect it, or ask the user for the port.

## Browser testing

- When testing in the browser, ALWAYS open the browser console (DevTools →
  Console) and check for errors/warnings. Client-side runtime errors
  (failed imports, Svelte runtime errors, hydration issues, bad Inertia
  props, network 4xx/5xx on XHR) do NOT show up in `bun run typecheck` or
  the build — the build compiles, the page renders, and the bug is silent
  until you read the console. A green build + green tests does NOT mean the
  page works; the console is the source of truth for client-side failures.
- Use the `browser` tool (`xd://browser`) to drive a real tab and read
  `console` output, or screenshot DevTools. Do not declare a UI change
  verified without having read the console for the page you changed.

## Style

- **Styling is done with Tailwind utility classes** in Svelte components
  (`class="flex items-center gap-2 …"`). Do NOT write per-component CSS —
  `src/client/styles.css` holds design-token CSS variables, `@keyframes`,
  and the global `.beui-*` animation classes the `ui/` primitives use.
  New styling = new utility classes in the component.
- Design tokens are beUI's verbatim theme (`--background`, `--foreground`,
  `--card`, `--border`, `--primary`, …) in `src/client/styles.css`, bridged
  to Tailwind theme tokens via `@theme inline` in `src/client/tailwind.css`.
  Use the token-based utilities (`bg-background`, `bg-card`,
  `text-foreground`, `text-muted-foreground`, `bg-muted`, `bg-primary`,
  `text-primary-foreground`, `border-border`, `text-destructive`, etc.) so
  dark mode auto-switches via `var()`. No hardcoded palette colors.
- Dark mode uses `[data-theme="dark"]` + `.dark` class on `<html>` (not
  `prefers-color-scheme`). Prefer token utilities over `dark:` overrides;
  the `dark:` variant maps to both selectors for the rare one-off.
- Ported beUI primitives (`src/client/components/ui/`) keep be-ui's class
  maps verbatim (`button.ts` / `card.ts` / `menu.ts`) and adapt only the
  animation mechanism to native Svelte (CSS transitions/animations on
  beUI easing tokens). Component `<style>` blocks are dropped by the Bun
  Svelte plugin (`css: "external"` output is discarded) — global
  keyframes/classes belong in `styles.css`.
- `@keyframes` that cannot be expressed as utilities live in `styles.css`
  and are referenced via `animate-[name_duration_ease]`.
- Match the repo's current style: 2-space indent, double quotes, semicolons
  (normalized by the editor/agent formatter; `tests/` and the route files are
  the reference). When editing an existing file, match that file's
  formatting.
- Keep changes minimal and conventional; delete dead code rather than
  leaving shims or aliases behind a rename.
