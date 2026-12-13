import { describe, expect, it } from "vitest";

import {
  escapeHtml,
  passwordResetEmail,
  verificationEmail,
} from "@/lib/email-templates";

describe("email templates", () => {
  it("escapes user-controlled names", () => {
    expect(escapeHtml(`Ada <ada@example.com> & "co"`)).toBe(
      "Ada &lt;ada@example.com&gt; &amp; &quot;co&quot;",
    );

    const content = verificationEmail("<script>alert(1)</script>", "https://x.test/v?t=1");
    expect(content.html).not.toContain("<script>");
    expect(content.html).toContain("&lt;script&gt;");
    expect(content.text).toContain("<script>");
  });

  it("includes the one-use link in both bodies", () => {
    const url = "https://microstockguru.test/api/auth/verify-email?token=abc";
    const verify = verificationEmail("Ada", url);
    expect(verify.subject).toMatch(/verify/i);
    expect(verify.html).toContain("token=abc");
    expect(verify.text).toContain(url);

    const reset = passwordResetEmail("Ada", url);
    expect(reset.subject).toMatch(/reset/i);
    expect(reset.html).toContain("one hour");
    expect(reset.text).toContain(url);
  });
});
