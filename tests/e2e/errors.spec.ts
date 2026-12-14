import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("404 page renders accessibly", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Dev-mode HMR can still be settling; avoid an axe mid-navigation race.
  await page.waitForLoadState("networkidle");

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );

  expect(serious).toEqual([]);
});
