import { describe, expect, it } from "vitest";

import { isAdmin, isProtectedPath, roleChangeBlocked } from "@/lib/access";

describe("access rules", () => {
  it("protects the account and admin trees only", () => {
    expect(isProtectedPath("/account")).toBe(true);
    expect(isProtectedPath("/account/settings")).toBe(true);
    expect(isProtectedPath("/admin")).toBe(true);
    expect(isProtectedPath("/admin/users/1")).toBe(true);
    expect(isProtectedPath("/gallery")).toBe(false);
    expect(isProtectedPath("/accounting")).toBe(false);
  });

  it("only treats the admin role as admin", () => {
    expect(isAdmin("admin")).toBe(true);
    expect(isAdmin("user")).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });

  it("protects the last admin", () => {
    expect(roleChangeBlocked(1, "admin", "user")).toMatch(/last admin/i);
    expect(roleChangeBlocked(2, "admin", "user")).toBeNull();
    expect(roleChangeBlocked(1, "user", "admin")).toBeNull();
    expect(roleChangeBlocked(1, "admin", "admin")).toBeNull();
  });
});
