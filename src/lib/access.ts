/** Pure access rules, shared by the proxy (optimistic) and the server guards. */

export const PROTECTED_PREFIXES = ["/account", "/admin"] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export type Role = string | null | undefined;

export function isAdmin(role: Role): boolean {
  return role === "admin";
}

/**
 * Role changes must never remove the last admin (PLAN 8.3).
 * Returns the reason when the change is refused.
 */
export function roleChangeBlocked(
  adminCount: number,
  currentRole: Role,
  nextRole: Role,
): string | null {
  if (currentRole === "admin" && nextRole !== "admin" && adminCount <= 1) {
    return "The last admin cannot be demoted, banned or deleted";
  }
  return null;
}
