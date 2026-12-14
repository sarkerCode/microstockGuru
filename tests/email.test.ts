import { describe, expect, it, vi } from "vitest";

import {
  EmailNotConfiguredError,
  emailConfig,
  sendEmail,
  type MailTransport,
} from "@/lib/email";

const RESEND_CONFIG = {
  kind: "resend" as const,
  apiKey: "key_test",
  from: "Guru <no-reply@example.com>",
};

const GMAIL_CONFIG = {
  kind: "gmail" as const,
  user: "owner@gmail.com",
  pass: "app-password",
  from: "owner@gmail.com",
};

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("email sender", () => {
  it("prefers Gmail when configured", () => {
    expect(emailConfig({})).toBeNull();
    expect(emailConfig({ RESEND_API_KEY: "key" })).toBeNull();
    expect(
      emailConfig({
        RESEND_API_KEY: "key_test",
        EMAIL_FROM: "Guru <no-reply@example.com>",
      }),
    ).toEqual(RESEND_CONFIG);
    expect(
      emailConfig({
        RESEND_API_KEY: "key",
        EMAIL_FROM: "from@example.com",
        GMAIL_USER: "owner@gmail.com",
        GMAIL_APP_PASSWORD: "app-password",
      }),
    ).toEqual(GMAIL_CONFIG);
    expect(emailConfig({ GMAIL_USER: "owner@gmail.com" })).toBeNull();
    expect(
      emailConfig({
        GMAIL_USER: "owner@gmail.com",
        GMAIL_APP_PASSWORD: "app-password",
        EMAIL_FROM_NODEMAILER: "Brand <owner@gmail.com>",
      }),
    ).toMatchObject({ kind: "gmail", from: "Brand <owner@gmail.com>" });
  });

  it("fails clearly when not configured", async () => {
    await expect(
      sendEmail(
        { to: "user@example.com", subject: "Hi", html: "<p>Hi</p>" },
        { config: null },
      ),
    ).rejects.toBeInstanceOf(EmailNotConfiguredError);
  });

  it("sends through Gmail SMTP", async () => {
    const transport: MailTransport = {
      sendMail: vi.fn().mockResolvedValue({ messageId: "<abc@gmail.com>" }),
    };

    const result = await sendEmail(
      {
        to: "user@example.com",
        subject: "Verify",
        html: "<p>Hi</p>",
        text: "Hi",
        replyTo: "support@example.com",
      },
      { config: GMAIL_CONFIG, transport },
    );

    expect(result).toEqual({ id: "<abc@gmail.com>" });
    expect(transport.sendMail).toHaveBeenCalledWith({
      from: "owner@gmail.com",
      to: ["user@example.com"],
      subject: "Verify",
      html: "<p>Hi</p>",
      text: "Hi",
      replyTo: "support@example.com",
    });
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
      { config: RESEND_CONFIG, fetchImpl },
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
      { config: RESEND_CONFIG, fetchImpl },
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
        { config: RESEND_CONFIG, fetchImpl },
      ),
    ).rejects.toThrow("Resend rejected the email (HTTP 422)");
  });

  it("rejects a Resend response without a message id", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(jsonResponse({}));

    await expect(
      sendEmail(
        { to: "user@example.com", subject: "Hi", html: "Hi" },
        { config: RESEND_CONFIG, fetchImpl },
      ),
    ).rejects.toThrow("missing a message id");
  });
});
