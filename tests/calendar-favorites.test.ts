import { describe, expect, it, vi } from "vitest";

import { createFavoritesStore, type FavoritesStorage } from "@/lib/calendar-favorites";

function fakeStorage(): FavoritesStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe("calendar favorites", () => {
  it("toggles and persists ids", () => {
    const storage = fakeStorage();
    const store = createFavoritesStore(() => storage);

    expect(store.snapshot()).toEqual([]);
    expect(store.toggle("christmas")).toEqual(["christmas"]);
    expect(store.toggle("easter")).toEqual(["christmas", "easter"]);
    expect(store.toggle("christmas")).toEqual(["easter"]);

    const reloaded = createFavoritesStore(() => storage);
    expect(reloaded.snapshot()).toEqual(["easter"]);
  });

  it("keeps a stable snapshot identity and notifies subscribers", () => {
    const storage = fakeStorage();
    const store = createFavoritesStore(() => storage);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    const first = store.snapshot();
    expect(store.snapshot()).toBe(first);

    store.toggle("diwali");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.snapshot()).not.toBe(first);

    unsubscribe();
    store.toggle("holi");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("survives broken JSON and missing storage", () => {
    const storage = fakeStorage();
    storage.map.set("microstockguru:calendar-favorites", "{nope");
    expect(createFavoritesStore(() => storage).snapshot()).toEqual([]);

    const store = createFavoritesStore(() => null);
    expect(store.toggle("x")).toEqual(["x"]);
    expect(store.snapshot()).toEqual(["x"]);
  });

  it("has an empty server snapshot", () => {
    const store = createFavoritesStore(() => fakeStorage());
    expect(store.serverSnapshot()).toEqual([]);
  });
});
