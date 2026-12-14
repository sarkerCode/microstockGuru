/**
 * Auth endpoints the app refuses outright, independent of the UI
 * (PLAN 8.3: impersonation is disabled in UI and blocked by permissions).
 */
const BLOCKED_SUFFIXES = ["/admin/impersonate-user", "/admin/impersonate"];

export function isBlockedAuthRequest(pathname: string): boolean {
  return BLOCKED_SUFFIXES.some(
    (suffix) => pathname === suffix || pathname.endsWith(suffix),
  );
}
