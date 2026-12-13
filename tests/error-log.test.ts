import { describe, expect, it } from "vitest";

import { errorLogPayload, sanitizeMessage } from "@/lib/error-log";

describe("error logging", () => {
  it("keeps only safe fields", () => {
    const payload = errorLogPayload(
      new Error("render failed"),
      { path: "/studio/pattern", method: "GET" },
      { routePath: "/studio/pattern" },
    );

    expect(payload).toEqual({
      name: "Error",
      message: "render failed",
      digest: undefined,
      path: "/studio/pattern",
      method: "GET",
      route: "/studio/pattern",
    });
  });

  it("redacts long encoded tokens", () => {
    const token = "A".repeat(120);
    expect(sanitizeMessage(`recipe ${token}`)).toBe("recipe [redacted]");
  });
});
