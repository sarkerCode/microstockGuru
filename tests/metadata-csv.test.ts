import { describe, expect, it } from "vitest";

import { toAdobeCsv } from "@/lib/metadata/csv";

describe("adobe csv", () => {
  it("writes a header and escaped rows", () => {
    const csv = toAdobeCsv([
      {
        filename: "a.png",
        title: 'A "quoted" title',
        description: "d",
        keywords: ["one", "two"],
      },
    ]);
    const [header, row] = csv.split("\n");

    expect(header).toBe("Filename,Title,Keywords,Category,Releases");
    expect(row).toContain('"A ""quoted"" title"');
    expect(row).toContain('"one, two"');
    expect(row).toContain('"Graphic Resources"');
  });
});
