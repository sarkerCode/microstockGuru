import { describe, expect, it } from "vitest";

import { serverEnv } from "@/lib/env";

describe("serverEnv", () => {
  it("returns typed values", () => {
    const env = serverEnv({ DATABASE_URL: "postgres://localhost/db" });
    expect(env.DATABASE_URL).toBe("postgres://localhost/db");
  });

  it("explains a missing variable", () => {
    expect(() => serverEnv({})).toThrow(
      /DATABASE_URL: DATABASE_URL is required/,
    );
  });
});
