export type EmailContent = {
  subject: string;
  html: string;
  text: string;
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layout(title: string, body: string): string {
  return [
    "<!doctype html><html><body style=\"font-family:ui-sans-serif,system-ui,sans-serif;color:#0b0d10;line-height:1.5\">",
    `<h1 style="font-size:18px">${title}</h1>`,
    body,
    '<p style="color:#6b7280;font-size:12px">microstockGuru · seamless pattern tools</p>',
    "</body></html>",
  ].join("");
}

export function verificationEmail(name: string, url: string): EmailContent {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);
  return {
    subject: "Verify your microstockGuru email",
    html: layout(
      "Verify your email",
      `<p>Hi ${safeName},</p><p>Confirm your email to finish setting up your account. The link works once and expires in one hour.</p><p><a href="${safeUrl}">Verify email</a></p><p>If you did not sign up, you can ignore this email.</p>`,
    ),
    text: `Hi ${name},\n\nVerify your email (one use, expires in one hour):\n${url}\n\nIf you did not sign up, ignore this email.\n`,
  };
}

export function passwordResetEmail(name: string, url: string): EmailContent {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);
  return {
    subject: "Reset your microstockGuru password",
    html: layout(
      "Reset your password",
      `<p>Hi ${safeName},</p><p>Use the link below to choose a new password. It works once and expires in one hour.</p><p><a href="${safeUrl}">Reset password</a></p><p>If you did not ask for this, you can ignore this email.</p>`,
    ),
    text: `Hi ${name},\n\nReset your password (one use, expires in one hour):\n${url}\n\nIf you did not ask for this, ignore this email.\n`,
  };
}
