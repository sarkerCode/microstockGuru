import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("jpg studio renders accessibly", async ({ page }) => {
  await page.goto("/studio/jpg", { waitUntil: "domcontentloaded" });

  await expect(page.getByRole("heading", { name: "Styles" })).toBeVisible();
  await expect(
    page.getByRole("img", { name: "JPG background preview" }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );

  expect(serious).toEqual([]);
});

test("jpg studio exports a jpeg", async ({ page }) => {
  await page.goto("/studio/jpg");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JPG" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.jpg$/);
});
