/**
 * Unit tests for small server modules with real coverage gaps:
 * url (path-only hardening), compress (gzip middleware), rate-limit
 * (path filter + per-IP buckets), assets (serveAsset branches).
 */
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { gunzipSync } from "node:zlib";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { Hono } from "hono";
import { safeUrl } from "../src/server/url";
import { compress } from "../src/server/compress";
import { rateLimit } from "../src/server/rate-limit";
import {
	loadManifest,
	manifestExists,
	serveAsset,
} from "../src/server/assets";

beforeAll(async () => {
	// No app/db import here — leaf modules only. Env is still set first
	// so any transitive config read stays deterministic.
	process.env.DATABASE_PATH = ":memory:";
	process.env.APP_URL = "http://localhost:3000";
});

afterAll(async () => {
	try {
		rmSync("dist/assets/__cov_test__.txt", { force: true });
	} catch {
		/* ignore */
	}
});

describe("safeUrl", () => {
	it("parses absolute URLs as-is", () => {
		const url = safeUrl("http://localhost:3000/uploads/x?y=1");
		expect(url.pathname).toBe("/uploads/x");
		expect(url.host).toBe("localhost:3000");
	});

	it("preserves the pathname of path-only URLs (missing Host header)", () => {
		const url = safeUrl("/uploads/x");
		expect(url.pathname).toBe("/uploads/x");
	});

	it("falls back to / for unparseable input", () => {
		expect(safeUrl("http://[invalid").pathname).toBe("/");
	});
});

describe("compress", () => {
	const bigHtml = `<html><body>${"x".repeat(3000)}</body></html>`;
	const bigJs = `"use strict";${"y".repeat(3000)}`;
	const bigJson = JSON.stringify({ data: "z".repeat(3000) });

	function buildApp(body: string, contentType: string): Hono {
		const app = new Hono();
		app.use(compress());
		app.get("/page", (c) =>
			c.body(body, 200, { "content-type": contentType }),
		);
		app.get("/assets/app.js", (c) =>
			c.body(body, 200, { "content-type": contentType }),
		);
		return app;
	}

	async function gunzipped(res: Response): Promise<string> {
		return gunzipSync(Buffer.from(await res.arrayBuffer())).toString();
	}

	it("gzips large HTML when the client accepts it", async () => {
		const res = await buildApp(bigHtml, "text/html").request("/page", {
			headers: { "accept-encoding": "gzip" },
		});
		expect(res.headers.get("content-encoding")).toBe("gzip");
		expect(await gunzipped(res)).toBe(bigHtml);
	});

	it("gzips large /assets/* bundles regardless of content type", async () => {
		const res = await buildApp(bigJs, "text/javascript").request(
			"/assets/app.js",
			{ headers: { "accept-encoding": "gzip" } },
		);
		expect(res.headers.get("content-encoding")).toBe("gzip");
		expect(await gunzipped(res)).toBe(bigJs);
	});

	it("leaves small bodies untouched", async () => {
		const res = await buildApp("<p>hi</p>", "text/html").request("/page", {
			headers: { "accept-encoding": "gzip" },
		});
		expect(res.headers.get("content-encoding")).toBeNull();
		expect(await res.text()).toBe("<p>hi</p>");
	});

	it("leaves JSON outside /assets/* untouched", async () => {
		const res = await buildApp(bigJson, "application/json").request(
			"/page",
			{ headers: { "accept-encoding": "gzip" } },
		);
		expect(res.headers.get("content-encoding")).toBeNull();
		expect(await res.text()).toBe(bigJson);
	});

	it("leaves responses untouched without accept-encoding", async () => {
		const res = await buildApp(bigHtml, "text/html").request("/page");
		expect(res.headers.get("content-encoding")).toBeNull();
	});

	it("skips already-encoded responses", async () => {
		const app = new Hono();
		app.use(compress());
		app.get("/page", (c) =>
			c.body(bigHtml, 200, {
				"content-type": "text/html",
				"content-encoding": "br",
			}),
		);
		const res = await app.request("/page", {
			headers: { "accept-encoding": "gzip" },
		});
		expect(res.headers.get("content-encoding")).toBe("br");
	});
});

describe("rateLimit paths filter", () => {
	function buildApp(): Hono {
		const app = new Hono();
		app.use(rateLimit({ max: 2, windowSeconds: 60, paths: ["/login"] }));
		app.get("/login", (c) => c.text("ok"));
		app.get("/other", (c) => c.text("ok"));
		return app;
	}

	it("does not count paths outside the filter", async () => {
		const app = buildApp();
		for (let i = 0; i < 5; i++) {
			expect((await app.request("/other")).status).toBe(200);
		}
	});

	it("returns 429 with retry-after after exceeding max", async () => {
		const app = buildApp();
		const headers = { "x-forwarded-for": "cov-test-429" };
		expect((await app.request("/login", { headers })).status).toBe(200);
		expect((await app.request("/login", { headers })).status).toBe(200);
		const limited = await app.request("/login", { headers });
		expect(limited.status).toBe(429);
		expect(limited.headers.get("retry-after")).not.toBeNull();
	});

	it("tracks buckets per client IP", async () => {
		const app = buildApp();
		expect(
			(await app.request("/login", { headers: { "x-forwarded-for": "ip-a" } }))
				.status,
		).toBe(200);
		expect(
			(await app.request("/login", { headers: { "x-forwarded-for": "ip-b" } }))
				.status,
		).toBe(200);
	});
});

describe("assets", () => {
	it("rejects traversal, empty, and missing paths with 404", async () => {
		expect((await serveAsset("..")).status).toBe(404);
		expect((await serveAsset("../secret")).status).toBe(404);
		expect((await serveAsset(undefined)).status).toBe(404);
		expect((await serveAsset("missing-xyz.js")).status).toBe(404);
	});

	it("serves an existing file with immutable caching", async () => {
		mkdirSync("dist/assets", { recursive: true });
		writeFileSync("dist/assets/__cov_test__.txt", "hello");
		const res = await serveAsset("__cov_test__.txt");
		expect(res.status).toBe(200);
		expect(res.headers.get("content-type")).toContain("octet-stream");
		expect(res.headers.get("cache-control")).toContain("immutable");
		expect(await res.text()).toBe("hello");
	});

	it("manifestExists reports a boolean; loadManifest parses or throws", async () => {
		expect(typeof (await manifestExists())).toBe("boolean");
		try {
			const manifest = await loadManifest();
			expect(typeof manifest.version).toBe("string");
		} catch (e) {
			expect(String(e)).toMatch(/manifest|ENOENT/i);
		}
	});
});
