import { describe, expect, it } from "vitest";

import { isBlockedAuthRequest } from "@/lib/auth-policy";

describe("auth policy", () => {
  it("blocks impersonation endpoints", () => {
    expect(isBlockedAuthRequest("/api/auth/admin/impersonate-user")).toBe(true);
    expect(isBlockedAuthRequest("/api/auth/admin/impersonate")).toBe(true);
  });

  it("leaves normal endpoints open", () => {
    expect(isBlockedAuthRequest("/api/auth/sign-in/email")).toBe(false);
    expect(isBlockedAuthRequest("/api/auth/admin/list-users")).toBe(false);
    expect(isBlockedAuthRequest("/api/auth/get-session")).toBe(false);
  });
});
