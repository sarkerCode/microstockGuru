import { del, get, keys, set } from "idb-keyval";

import type { Recipe } from "@/recipe/schema";

export type Draft = { id: string; recipe: Recipe; savedAt: number };

type DraftKv = {
  get: <T>(key: string) => Promise<T | undefined>;
  set: (key: string, value: unknown) => Promise<void>;
  del: (key: string) => Promise<void>;
  keys: () => Promise<string[]>;
};

type DraftOptions = { now?: () => number; newId?: () => string };

const PREFIX = "draft:";

export function createDraftStore(kv: DraftKv, options: DraftOptions = {}) {
  const now = options.now ?? (() => Date.now());
  const newId = options.newId ?? (() => `${PREFIX}${crypto.randomUUID()}`);

  return {
    async save(recipe: Recipe, id = newId()): Promise<Draft> {
      const draft: Draft = { id, recipe, savedAt: now() };
      await kv.set(id, draft);
      return draft;
    },

    async list(): Promise<Draft[]> {
      const all = await kv.keys();
      const drafts = await Promise.all(
        all
          .filter((key) => key.startsWith(PREFIX))
          .map((key) => kv.get<Draft>(key)),
      );

      return drafts
        .filter((draft): draft is Draft => Boolean(draft))
        .sort((a, b) => b.savedAt - a.savedAt);
    },

    async remove(id: string): Promise<void> {
      await kv.del(id);
    },
  };
}

export const drafts = createDraftStore({
  get,
  set,
  del,
  keys: async () => (await keys()).map(String),
});
