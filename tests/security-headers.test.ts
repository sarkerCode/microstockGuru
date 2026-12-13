import { describe, expect, it } from "vitest";

import nextConfig from "../next.config";

describe("security headers", () => {
  it("sets the baseline headers", async () => {
    const rules = await nextConfig.headers?.();
    const headers = rules?.[0]?.headers ?? [];
    const keys = headers.map((header) => header.key);

    expect(keys).toEqual(
      expect.arrayContaining([
        "X-Content-Type-Options",
        "Referrer-Policy",
        "X-Frame-Options",
        "Permissions-Policy",
        "Content-Security-Policy",
      ]),
    );

    const csp = headers.find(
      (header) => header.key === "Content-Security-Policy",
    )?.value;
    expect(csp).toContain("frame-ancestors 'none'");
  });
});
