import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("png studio renders accessibly", async ({ page }) => {
  await page.goto("/studio/png");

  await expect(
    page.getByRole("heading", { name: "Mode library" }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "PNG asset preview" }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );

  expect(serious).toEqual([]);
});

test("png studio exports a png", async ({ page }) => {
  await page.goto("/studio/png");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PNG" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.png$/);
});
