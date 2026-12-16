---
name: hono-subapp-middleware-scope
description: Hono sub-app middleware scope gotcha where app.route mount runs sub-app middleware on ALL paths under the mount. Use when registering sub-apps, scoping middleware, or debugging middleware firing on unexpected routes.
---

# Hono sub-app middleware scope (app.route("/", subApp))

`app.route("/", subApp)` runs the sub-app's `app.use()` middleware for
**ALL paths** under the mount point — not only routes registered in
that sub-app. If the sub-app has no matching route, the request still
forwards to the next app, but its middleware has already run.

## Bug it caused (verified 2026-08-10)

The "auth" rate limiter installed in `auth.routes.ts` (sub-app mounted
at "/") counted **every request** — `/`, `/dashboard`, `/profile`, etc. —
with the same bucket and max (30/60s). Effect: a user browsing 30 pages
in a minute gets 429 across the entire site.

Test: 60× GET / → 30× 302 + 30× 429 (when all of them should be 302).

## Fix

Add a path filter to the limiter (`paths?: string[]` option):

```ts
app.use(rateLimit({
  max: config.rateLimit.authMax,
  windowSeconds: config.rateLimit.authWindow,
  scope: "auth",          // kilat (KV) — dulak has no scope
  paths: ["/login", "/register", "/forgot-password", "/reset-password", "/logout"],
}));
```

In the middleware, check the pathname first:
```ts
if (opts.paths) {
  const pathname = new URL(c.req.url).pathname;
  if (!opts.paths.includes(pathname)) return next();
}
```

## Quick check

- 60× GET / → all 200/302 (not 429)
- 40× POST /login → 30× regular 4xx + 10× 429 (brute force still blocked)

## Links
- `rate-limit.ts` (dulak & kilat) — implementation + comments
- `analyses/security-audit-2026-08-10.md` — audit context
