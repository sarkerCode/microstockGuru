import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const source = readFileSync("scripts/grant-admin.mjs", "utf8");

describe("first admin seed", () => {
  it("takes the email at runtime and commits no address", () => {
    expect(source).toContain("process.argv[2]");
    expect(source).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });

  it("refuses to run without a database or an email", () => {
    expect(source).toContain("DATABASE_URL is not set");
    expect(source).toContain("process.exit(1)");
  });
});
