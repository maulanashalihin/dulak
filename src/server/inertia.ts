/**
 * Minimal, dependency-free Inertia v3 server adapter for Hono.
 * Implements the v3 wire protocol:
 *  - full HTML shell (with in-process React SSR) for browser visits
 *  - JSON page payloads for X-Inertia requests
 *  - 409 + X-Inertia-Location on asset version mismatch
 *  - partial reloads (X-Inertia-Partial-*)
 *  - shared props (auth) + flash + errors merged into every page
 *
 * The adapter is framework-light: it only needs the Request, the headers
 * (lowercase-keyed, as `Headers.entries()` yields), and the per-request
 * session slice. Response building is plain `Response` objects, so nothing
 * here is Hono-specific beyond the type names.
 */
import type { Page } from "@inertiajs/core";
import type { FlashData, SharedPageProps } from "../shared/types";
import { config } from "./config";
import { clearFlash } from "./auth";

// Dynamic import of the SSR renderer — allows dev hot-reload to invalidate
// Bun's module cache (see client-watcher.ts). In production this resolves
// once and caches normally.
type SsrRenderer = typeof import("../client/ssr");
let ssrRenderer: SsrRenderer | null = null;
async function getRenderer(): Promise<SsrRenderer> {
	// dist/ssr.js is a Bun.build output (no .d.ts); types come from the
	// source import above. The runtime must load the bundle because Bun's
	// runtime cannot resolve the `svelte`/`vue` export condition from source.
	// @ts-expect-error — no declaration file for dist/ssr.js
	if (!ssrRenderer) ssrRenderer = (await import("../../dist/ssr.js")) as SsrRenderer;
	return ssrRenderer;
}

/** Invalidate the cached SSR renderer so the next render re-imports the
 *  freshly built module. Called by client-watcher.ts after a dev rebuild. */
export function invalidateSsrRenderer(): void {
	ssrRenderer = null;
}

export interface InertiaAssets {
	/** Asset version used for cache busting + Inertia version negotiation. */
	version: string;
	/** Emitted JS entrypoint, relative to dist/, e.g. assets/app-abc123.js */
	js: string;
	/** Emitted stylesheet, relative to dist/, e.g. assets/app-abc123.css */
	css: string;
}

/** The slice of request context the adapter needs. */
export interface InertiaContext {
	request: Request;
	/** Lowercase-keyed request headers (as `Headers.entries()` yields). */
	headers: Record<string, string | undefined>;
	user: SharedPageProps["auth"]["user"];
	flash: FlashData;
	sessionToken: string | null;
	/** Per-request CSP nonce for inline scripts/styles. */
	cspNonce: string;
}

const splitList = (value: string | undefined): string[] | undefined =>
	value
		? value
				.split(",")
				.map((s) => s.trim())
				.filter(Boolean)
		: undefined;

export class Inertia {
	constructor(
		private c: InertiaContext,
		private assets: InertiaAssets,
	) {}

	/** True when the request came from the Inertia client (XHR). */
	get isXhr(): boolean {
		return this.c.headers["x-inertia"] === "true";
	}

	/** The request URL with scheme corrected from APP_URL.
	 *  Behind a TLS-terminating proxy (Cloudflare Flexible), the origin
	 *  connection is HTTP so request.url is http:// — but the browser
	 *  sees https://. We take the scheme from APP_URL (set by the operator)
	 *  and keep the host from the actual request (supports multi-domain). */
	private get requestUrl(): URL {
		try {
			const url = new URL(this.c.request.url);
			url.protocol = new URL(config.appUrl).protocol;
			return url;
		} catch {
			return new URL("http://localhost/");
		}
	}

	private get currentUrl(): string {
		const url = this.requestUrl;
		// `?_spa` plus its version-keyed `?v` companion (the client sends
		// both on every XHR, see `app.ts`). Never part of the canonical
		// page URL: leaking a stray param into page.url or the 409
		// Location would put it in the address bar. Stripping is a no-op
		// for normal traffic.
		url.searchParams.delete("_spa");
		url.searchParams.delete("v");
		const q = url.searchParams.toString();
		return url.pathname + (q ? `?${q}` : "");
	}

	private get versionMatches(): boolean {
		const header = this.c.headers["x-inertia-version"];
		return !header || header === this.assets.version;
	}

	/** Build the v3 page payload for `component`, applying partial reloads.
	 *  When `isPublic` is true, `auth.user` and `flash` are omitted from the
	 *  payload so the rendered HTML is identical for all visitors (CDN-cacheable).
	 *  The client fetches user identity separately via `GET /api/session`. */
	page(
		component: string,
		props: Record<string, unknown> = {},
		errors?: Record<string, string>,
		isPublic = false,
	): Page {
		let pageProps = props;
		if (this.c.headers["x-inertia-partial-component"] === component) {
			const only = splitList(this.c.headers["x-inertia-partial-data"]);
			const except = splitList(this.c.headers["x-inertia-partial-except"]);
			if (only) {
				pageProps = Object.fromEntries(
					Object.entries(props).filter(([k]) => only.includes(k)),
				);
			}
			if (except) {
				pageProps = Object.fromEntries(
					Object.entries(pageProps).filter(([k]) => !except.includes(k)),
				);
			}
		}
		const { errors: flashErrors, ...flash } = this.c.flash;
		const sharedProps: Record<string, unknown> = {
			...pageProps,
			errors: errors ?? flashErrors ?? {},
		};
		if (!isPublic) sharedProps.auth = { user: this.c.user };
		const pageObj: Record<string, unknown> = {
			component,
			props: sharedProps as unknown as Page["props"],
			url: this.currentUrl,
			version: this.assets.version,
		};
		if (!isPublic) pageObj.flash = flash;
	return pageObj as unknown as Page;
	}

	/**
	 * Render a page: full HTML (SSR when enabled) for browser visits, JSON for
	 * Inertia XHR. When config.ssr is false, ships an empty shell with the page
	 * payload inlined as JSON so the client renders from scratch (no hydrate).
	 * SSR is also skipped for authenticated routes (this.c.user set): those
	 * pages are behind an auth wall (no SEO benefit) and the client hydrates
	 * and replaces server HTML anyway, so SSR is pure waste — ship the empty
	 * shell instead. Consumes the one-shot flash after building the payload.
	 *
	 * When `options.public` is true, the page payload omits `auth.user` and
	 * `flash` (see `page()`), SSR runs even for logged-in users (the HTML is
	 * user-agnostic), and flash is not consumed here — the client fetches
	 * user identity + flash via `GET /api/session` instead.
	 */
	async render(
		component: string,
		props: Record<string, unknown> = {},
		options: { status?: number; public?: boolean } = {},
	): Promise<Response> {
		const page = this.page(component, props, undefined, options.public);

		if (this.isXhr) {
			if (!this.versionMatches) return this.locationVisit();
			if (!options.public) clearFlash(this.c.sessionToken);
			return this.json(page, options.status ?? 200);
		}

		let head: string[] = [];
		let body: string;
		if (config.ssr && (options.public || !this.c.user)) {
			const { renderPage } = await getRenderer();
			const rendered = await renderPage(page);
			head = rendered.head;
			body = rendered.body;
		} else {
			body = this.clientBody(page);
		}
		if (!options.public) clearFlash(this.c.sessionToken);
		return this.html(head, body, options.status ?? 200);
	}
	/**
	 * Non-SSR body: the Inertia v3 page payload inlined as JSON in a
	 * `<script data-page>` tag, plus an empty mount point. Mirrors the wire
	 * format `buildSSRBody` produces but omits `data-server-rendered` and the
	 * rendered HTML, so the client does a plain `createRoot` render.
	 */
	private clientBody(page: Page): string {
		const json = JSON.stringify(page).replace(/\//g, "\\/");
		return `<script data-page="app" type="application/json" nonce="${this.c.cspNonce}">${json}</script><div id="app"></div>`;
	}

	/** 422-style validation response, Inertia-aware. */
	error(
		component: string,
		errors: Record<string, string>,
		status = 422,
	): Response {
		if (this.isXhr) return this.json(this.page(component, {}, errors), status);
		return new Response(JSON.stringify({ errors }), {
			status,
			headers: { "content-type": "application/json" },
		});
	}

	/** 303 for redirect-after-write; 302 for plain navigation redirects. */
	redirect(path: string, status: 302 | 303 = 303): Response {
		return Response.redirect(
			new URL(path, this.requestUrl).toString(),
			status,
		);
	}

	// -- protocol internals ----------------------------------------------------

	private json(page: Page, status: number): Response {
		// Version-keyed edge cache (client appends `?v=`, see app.ts).
		// Cacheable ONLY when `v` equals this exact version: the edge key
		// then pins one generation per entry, so a pre-deploy payload can
		// never be served to a new bundle. Anything else — missing/stale
		// `v`, or a partial reload whose subset would poison the full key —
		// stays no-store (kills edge + browser caching in one header).
		// Partial bodies are small and props are SWR-served from memory,
		// so bypassing the cache costs nothing.
		const q = this.requestUrl.searchParams;
		const partial =
			this.c.headers["x-inertia-partial-component"] !== undefined ||
			this.c.headers["x-inertia-partial-data"] !== undefined ||
			this.c.headers["x-inertia-partial-except"] !== undefined;
		const cacheable = !partial && q.get("v") === this.assets.version;
		return new Response(JSON.stringify(page), {
			status,
			headers: {
				"content-type": "application/json; charset=utf-8",
				"cache-control": cacheable
					? "public, max-age=60, s-maxage=300, stale-while-revalidate=600"
					: "no-store",
				"x-inertia": "true",
				"x-inertia-version": this.assets.version,
			},
		});
	}

	/** 409 — client must full-reload: assets changed since it loaded. */
	private locationVisit(): Response {
		return new Response(null, {
			status: 409,
			headers: {
				"x-inertia-location": new URL(
					this.currentUrl,
					this.requestUrl,
				).toString(),
				"x-inertia-version": this.assets.version,
			},
		});
	}
	private html(head: string[], body: string, status: number): Response {
		const headTags = head.filter((h) => h && h.trim().length > 0);
		const hasTitle = headTags.some((h) => h.includes("<title"));
		const titleTag = hasTitle ? "" : "<title>Dulak</title>";
		const cssTag = this.assets.css
			? `<link rel="stylesheet" href="/assets/${this.assets.css}" />`
			: "";
		const favicon = `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#171717"/><path d="M12 9h2.2c5.6 0 9.3 3.1 9.3 7s-3.7 7-9.3 7H12V9Z" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="16" y="18.2" width="4.4" height="2.2" rx="1.1" fill="#171717"/></svg>',
		)}" />`;
		// Inline script: set data-theme + background-color on <html> before the
		// external stylesheet loads, so the page paints dark immediately (no FOUC).
		// Reads localStorage('theme'), falls back to prefers-color-scheme, defaults light.
		const themeBoot = `<script nonce="${this.c.cspNonce}">(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var el=document.documentElement;el.setAttribute('data-theme',t);el.classList.toggle('dark',t==='dark');el.style.backgroundColor=t==='dark'?'#151515':'#fdfdfd';}catch(e){document.documentElement.setAttribute('data-theme','light');}})();</script>`;
		const doc = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light dark" />
<meta name="csp-nonce" content="${this.c.cspNonce}" />
${favicon}
${titleTag}
${headTags.join("\n")}
${themeBoot}
${cssTag}
</head>
<body>
${body}
<script type="module" src="/assets/${this.assets.js}"></script>
</body>
</html>`;
		return new Response(doc, {
			status,
			headers: { "content-type": "text/html; charset=utf-8" },
		});
	}
}
