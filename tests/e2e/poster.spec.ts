import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("poster studio renders accessibly", async ({ page }) => {
  await page.goto("/studio/poster");
  await expect(page.getByText("Poster presets")).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );
  expect(serious).toEqual([]);
});

test("poster studio applies a preset and switches format", async ({ page }) => {
  await page.goto("/studio/poster");

  await page.getByRole("button", { name: /Minimal/ }).first().click();
  await expect(page.getByRole("button", { name: /Minimal/ }).first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "Story 9:16" }).click();
  await expect(page.getByText(/1024×1820/)).toBeVisible();
});
