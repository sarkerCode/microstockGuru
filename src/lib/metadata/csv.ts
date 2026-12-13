export type CsvRow = {
  filename: string;
  title: string;
  description: string;
  keywords: string[];
  category?: string;
};

const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;

/**
 * Adobe-style CSV. Column order is kept in one place because marketplace
 * templates change; recheck against the current Adobe template before release.
 */
export function toAdobeCsv(rows: CsvRow[]): string {
  const header = ["Filename", "Title", "Keywords", "Category", "Releases"];
  const lines = rows.map((row) =>
    [
      row.filename,
      row.title,
      row.keywords.join(", "),
      row.category ?? "Graphic Resources",
      "",
    ]
      .map(escape)
      .join(","),
  );

  return [header.join(","), ...lines].join("\n");
}
