import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("metadata studio renders accessibly", async ({ page }) => {
  await page.goto("/metadata", { waitUntil: "domcontentloaded" });

  await expect(page.getByRole("heading", { name: "Batch" })).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );

  expect(serious).toEqual([]);
});

test("metadata studio generates a batch and exports CSV", async ({ page }) => {
  await page.goto("/metadata");

  // Wait for hydration: the base-design thumbnail gets its width in an effect.
  await page.locator('canvas[width="64"]').waitFor({ timeout: 10_000 });

  await page.getByRole("button", { name: "Generate metadata" }).click();
  await expect(page.getByText(/variants generated/)).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /Export CSV/ }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.csv$/);
});
