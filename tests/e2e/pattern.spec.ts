import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("pattern studio renders accessibly", async ({ page }) => {
  await page.goto("/studio/pattern");

  await expect(page.getByRole("heading", { name: "Pattern" })).toBeVisible();
  await expect(
    page.getByRole("img", { name: "Seamless pattern preview" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Export PNG" })).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );

  expect(serious).toEqual([]);
});
