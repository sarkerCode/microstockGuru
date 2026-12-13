import { describe, expect, it } from "vitest";

import { createDraftStore } from "@/lib/drafts";
import { DEFAULT_RECIPE } from "@/recipe/schema";

describe("draft store", () => {
  it("saves, lists newest first and removes", async () => {
    const memory = new Map<string, unknown>();
    const kv = {
      get: async <T>(key: string) => memory.get(key) as T | undefined,
      set: async (key: string, value: unknown) => {
        memory.set(key, value);
      },
      del: async (key: string) => {
        memory.delete(key);
      },
      keys: async () => [...memory.keys()],
    };

    let clock = 0;
    let sequence = 0;
    const store = createDraftStore(kv, {
      now: () => ++clock,
      newId: () => `draft:${++sequence}`,
    });

    const first = await store.save(DEFAULT_RECIPE);
    const second = await store.save(DEFAULT_RECIPE);

    expect((await store.list()).map((draft) => draft.id)).toEqual([
      second.id,
      first.id,
    ]);

    await store.remove(first.id);
    expect((await store.list()).map((draft) => draft.id)).toEqual([second.id]);
  });
});
