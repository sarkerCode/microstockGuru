import { describe, expect, it, vi } from "vitest";

import {
  EmailNotConfiguredError,
  emailConfig,
  sendEmail,
} from "@/lib/email";

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("email sender", () => {
  it("reads configuration only when both values exist", () => {
    expect(emailConfig({})).toBeNull();
    expect(emailConfig({ RESEND_API_KEY: "key" })).toBeNull();
    expect(
      emailConfig({ RESEND_API_KEY: "key", EMAIL_FROM: "from@example.com" }),
    ).toEqual({ apiKey: "key", from: "from@example.com" });
  });

  it("fails clearly when not configured", async () => {
    await expect(
      sendEmail(
        { to: "user@example.com", subject: "Hi", html: "<p>Hi</p>" },
        { config: null },
      ),
    ).rejects.toBeInstanceOf(EmailNotConfiguredError);
  });

  it("posts to Resend with bearer auth and normalized recipients", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(jsonResponse({ id: "msg_123" }));

    const result = await sendEmail(
      {
        to: "user@example.com",
        subject: "Verify",
        html: "<p>Hi</p>",
        text: "Hi",
        replyTo: "support@example.com",
      },
      {
        config: { apiKey: "key_test", from: "Guru <no-reply@example.com>" },
        fetchImpl,
      },
    );

    expect(result).toEqual({ id: "msg_123" });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({
      Authorization: "Bearer key_test",
      "Content-Type": "application/json",
    });
    expect(JSON.parse(String(init?.body))).toEqual({
      from: "Guru <no-reply@example.com>",
      to: ["user@example.com"],
      subject: "Verify",
      html: "<p>Hi</p>",
      text: "Hi",
      reply_to: "support@example.com",
    });
  });

  it("accepts a recipient list", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(jsonResponse({ id: "msg_456" }));

    await sendEmail(
      { to: ["a@example.com", "b@example.com"], subject: "Hi", html: "Hi" },
      { config: { apiKey: "key", from: "from@example.com" }, fetchImpl },
    );

    const [, init] = fetchImpl.mock.calls[0];
    expect(JSON.parse(String(init?.body)).to).toEqual([
      "a@example.com",
      "b@example.com",
    ]);
  });

  it("surfaces HTTP failures without echoing the payload", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(new Response("secret details", { status: 422 }));

    await expect(
      sendEmail(
        { to: "user@example.com", subject: "Hi", html: "Hi" },
        { config: { apiKey: "key", from: "from@example.com" }, fetchImpl },
      ),
    ).rejects.toThrow("Resend rejected the email (HTTP 422)");
  });

  it("rejects a response without a message id", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(jsonResponse({}));

    await expect(
      sendEmail(
        { to: "user@example.com", subject: "Hi", html: "Hi" },
        { config: { apiKey: "key", from: "from@example.com" }, fetchImpl },
      ),
    ).rejects.toThrow("missing a message id");
  });
});
