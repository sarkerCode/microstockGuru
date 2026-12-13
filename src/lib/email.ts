export type EmailMessage = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
};

export type EmailConfig = {
  apiKey: string;
  from: string;
};

export type EmailResult = {
  id: string;
};

export class EmailNotConfiguredError extends Error {
  constructor() {
    super("Email is not configured: set RESEND_API_KEY and EMAIL_FROM");
    this.name = "EmailNotConfiguredError";
  }
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function emailConfig(
  source: Record<string, string | undefined> = process.env,
): EmailConfig | null {
  const apiKey = source.RESEND_API_KEY;
  const from = source.EMAIL_FROM;
  if (!apiKey || !from) return null;
  return { apiKey, from };
}

type EmailDependencies = {
  config?: EmailConfig | null;
  fetchImpl?: typeof fetch;
};

function messageId(payload: unknown): string {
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

  const fetchImpl = dependencies.fetchImpl ?? fetch;
  const response = await fetchImpl(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.from,
      to: Array.isArray(message.to) ? message.to : [message.to],
      subject: message.subject,
      html: message.html,
      ...(message.text ? { text: message.text } : {}),
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend rejected the email (HTTP ${response.status})`);
  }

  return { id: messageId(await response.json()) };
}
