import { describe, expect, it } from "vitest";

import { getAuth } from "@/lib/auth";

// getDb() is lazy: it only needs a valid URL, not a live database.
process.env.DATABASE_URL ??=
  "postgresql://user:password@localhost:5432/microstockguru";
process.env.BETTER_AUTH_SECRET ??= "test-secret-test-secret-test-secret";

describe("Better Auth", () => {
  it("responds on the ok endpoint", async () => {
    const response = await getAuth().handler(
      new Request("http://localhost:3000/api/auth/ok"),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("exposes the admin plugin", () => {
    const adminEndpoints = getAuth().api as unknown as Record<string, unknown>;
    expect("listUsers" in adminEndpoints).toBe(true);
  });
});
