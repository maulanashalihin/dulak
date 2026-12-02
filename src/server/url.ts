/**
 * Parse a request URL defensively. `request.url` is guaranteed valid by the
 * fetch spec, so the fallback is pure insurance — it keeps a malformed URL
 * from crashing middleware that only needs the pathname/host.
 *
 * The `http://localhost` base lets path-only URLs (Bun without a usable
 * `Host` header — see Hono GHSA-mhwf-w6q6-q58w) still parse so the pathname
 * is preserved instead of collapsing to `/`.
 */
export function safeUrl(raw: string): URL {
	try {
		return new URL(raw, "http://localhost");
	} catch {
		return new URL("http://localhost/");
	}
}
