export type FavoritesStorage = Pick<Storage, "getItem" | "setItem">;

const EMPTY: string[] = [];

export const FAVORITES_KEY = "microstockguru:calendar-favorites";

/**
 * Tiny external store for `useSyncExternalStore`. Snapshots are cached so the
 * identity is stable between renders (required by React).
 */
export function createFavoritesStore(
  getStorage: () => FavoritesStorage | null,
  key = FAVORITES_KEY,
) {
  const listeners = new Set<() => void>();
  let cache: string[] | null = null;

  const read = (): string[] => {
    try {
      const raw = getStorage()?.getItem(key) ?? null;
      if (!raw) return EMPTY;
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : EMPTY;
    } catch {
      return EMPTY;
    }
  };

  const snapshot = (): string[] => {
    cache ??= read();
    return cache;
  };

  const toggle = (id: string): string[] => {
    const current = snapshot();
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    cache = next;
    try {
      getStorage()?.setItem(key, JSON.stringify(next));
    } catch {
      // Storage may be full or blocked; the in-memory state still works.
    }
    for (const listener of listeners) listener();
    return next;
  };

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    snapshot,
    serverSnapshot: (): string[] => EMPTY,
    toggle,
  };
}

export const calendarFavorites = createFavoritesStore(() =>
  typeof window === "undefined" ? null : window.localStorage,
);
