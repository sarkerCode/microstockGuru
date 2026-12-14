import nodemailer from "nodemailer";

export type EmailMessage = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
};

export type EmailConfig =
  | { kind: "gmail"; user: string; pass: string; from: string }
  | { kind: "resend"; apiKey: string; from: string };

export type EmailResult = {
  id: string;
};

export class EmailNotConfiguredError extends Error {
  constructor() {
    super(
      "Email is not configured: set GMAIL_USER + GMAIL_APP_PASSWORD, or RESEND_API_KEY + EMAIL_FROM",
    );
    this.name = "EmailNotConfiguredError";
  }
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";

/** Gmail SMTP wins when configured; Resend stays as the fallback. */
export function emailConfig(
  source: Record<string, string | undefined> = process.env,
): EmailConfig | null {
  const gmailUser = source.GMAIL_USER;
  const gmailPass = source.GMAIL_APP_PASSWORD;
  if (gmailUser && gmailPass) {
    return {
      kind: "gmail",
      user: gmailUser,
      pass: gmailPass,
      from: source.EMAIL_FROM_NODEMAILER ?? gmailUser,
    };
  }

  const apiKey = source.RESEND_API_KEY;
  const from = source.EMAIL_FROM;
  if (apiKey && from) return { kind: "resend", apiKey, from };
  return null;
}

export type OutgoingMail = {
  from: string;
  to: string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
};

export type MailTransport = {
  sendMail: (mail: OutgoingMail) => Promise<unknown>;
};

function gmailTransport(user: string, pass: string): MailTransport {
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

function transportMessageId(info: unknown): string {
  if (info && typeof info === "object" && "messageId" in info) {
    const { messageId } = info as { messageId?: unknown };
    if (typeof messageId === "string" && messageId.length > 0) return messageId;
  }
  return "sent";
}

type EmailDependencies = {
  config?: EmailConfig | null;
  fetchImpl?: typeof fetch;
  transport?: MailTransport;
};

function resendMessageId(payload: unknown): string {
  if (payload && typeof payload === "object" && "id" in payload) {
    const { id } = payload as { id?: unknown };
    if (typeof id === "string" && id.length > 0) return id;
  }
  throw new Error("Resend response is missing a message id");
}

export async function sendEmail(
  message: EmailMessage,
  dependencies: EmailDependencies = {},
): Promise<EmailResult> {
  const config =
    dependencies.config === undefined ? emailConfig() : dependencies.config;
  if (!config) throw new EmailNotConfiguredError();

  const to = Array.isArray(message.to) ? message.to : [message.to];

  if (config.kind === "gmail") {
    const transport =
      dependencies.transport ?? gmailTransport(config.user, config.pass);
    const info = await transport.sendMail({
      // Gmail rewrites From to the authenticated account; the display name is kept.
      from: config.from,
      to,
      subject: message.subject,
      html: message.html,
      ...(message.text ? { text: message.text } : {}),
      ...(message.replyTo ? { replyTo: message.replyTo } : {}),
    });
    return { id: transportMessageId(info) };
  }

  const fetchImpl = dependencies.fetchImpl ?? fetch;
  const response = await fetchImpl(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.from,
      to,
      subject: message.subject,
      html: message.html,
      ...(message.text ? { text: message.text } : {}),
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend rejected the email (HTTP ${response.status})`);
  }

  return { id: resendMessageId(await response.json()) };
}
