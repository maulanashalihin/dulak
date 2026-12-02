/**
 * Mailer mailtrap-driver tests (live/send endpoint, no sandbox inbox id).
 * MAIL_DRIVER is read once at import, so this file pins mailtrap; resend
 * is covered by tests/mail-resend.test.ts.
 */
import { beforeAll, describe, expect, it } from "bun:test";

beforeAll(async () => {
	process.env.DATABASE_PATH = ":memory:";
	process.env.APP_URL = "http://localhost:3000";
	process.env.MAIL_DRIVER = "mailtrap";
	process.env.MAILTRAP_API_TOKEN = "test-mailtrap-token";
});

describe("sendMail via mailtrap", () => {
	it("posts the mailtrap payload with bearer auth", async () => {
		let captured: { url: string; init: RequestInit } | null = null;
		const realFetch = globalThis.fetch;
		globalThis.fetch = (async (url: unknown, init?: RequestInit) => {
			captured = { url: String(url), init: init ?? {} };
			return new Response("{}", { status: 200 });
		}) as typeof fetch;
		try {
			const { sendMail } = await import("../src/server/mailer");
			await sendMail({
				to: "d@example.com",
				subject: "Hi",
				text: "hello",
			});
		} finally {
			globalThis.fetch = realFetch;
		}
		expect(captured?.url).toBe("https://send.api.mailtrap.io/api/send");
		if (!captured) throw new Error("fetch not called");
		expect(
			(captured.init.headers as Record<string, string>).authorization,
		).toBe("Bearer test-mailtrap-token");
		const body = JSON.parse(String(captured.init.body));
		expect(body.to).toEqual([{ email: "d@example.com" }]);
		expect(body.from.email).toBe("no-reply@example.com");
		expect(body.html).toBe("hello");
	});
});
