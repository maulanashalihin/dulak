/**
 * Mailer resend-driver tests: request shape, html fallback, provider errors.
 * MAIL_DRIVER is read once at import, so this file pins resend; the log
 * driver is covered by tests/app.test.ts and mailtrap by
 * tests/mail-mailtrap.test.ts.
 */
import { afterEach, beforeAll, describe, expect, it } from "bun:test";

beforeAll(async () => {
	process.env.DATABASE_PATH = ":memory:";
	process.env.APP_URL = "http://localhost:3000";
	process.env.MAIL_DRIVER = "resend";
	process.env.RESEND_API_KEY = "test-resend-key";
});

type Captured = { url: string; init: RequestInit };
let lastReq: Captured | null = null;
let nextOk = true;
let nextStatus = 500;
let nextBody = "boom";
const realFetch = globalThis.fetch;

function mockFetch(): void {
	lastReq = null;
	globalThis.fetch = (async (url: unknown, init?: RequestInit) => {
		lastReq = { url: String(url), init: init ?? {} };
		if (nextOk) return new Response("{}", { status: 200 });
		return new Response(nextBody, { status: nextStatus });
	}) as typeof fetch;
}

afterEach(() => {
	globalThis.fetch = realFetch;
	nextOk = true;
});

describe("sendMail via resend", () => {
	it("posts the resend payload with bearer auth", async () => {
		mockFetch();
		const { sendMail } = await import("../src/server/mailer");
		await sendMail({
			to: "a@example.com",
			subject: "Hi",
			text: "hello",
			html: "<p>hello</p>",
		});
		expect(lastReq?.url).toBe("https://api.resend.com/emails");
		if (!lastReq) throw new Error("fetch not called");
		expect(
			(lastReq.init.headers as Record<string, string>).authorization,
		).toBe("Bearer test-resend-key");
		const body = JSON.parse(String(lastReq.init.body));
		expect(body.to).toEqual(["a@example.com"]);
		expect(body.subject).toBe("Hi");
		expect(body.html).toBe("<p>hello</p>");
	});

	it("falls back to text when html is omitted", async () => {
		mockFetch();
		const { sendMail } = await import("../src/server/mailer");
		await sendMail({ to: "b@example.com", subject: "S", text: "plain" });
		expect(JSON.parse(String(lastReq?.init.body)).html).toBe("plain");
	});

	it("throws with status and detail on provider error", async () => {
		mockFetch();
		nextOk = false;
		nextStatus = 502;
		nextBody = "bad gateway";
		const { sendMail } = await import("../src/server/mailer");
		await expect(
			sendMail({ to: "c@example.com", subject: "S", text: "t" }),
		).rejects.toThrow("Mail provider error 502: bad gateway");
	});
});
