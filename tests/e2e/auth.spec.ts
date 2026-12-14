import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

async function expectNoSeriousViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );
  expect(serious).toEqual([]);
}

test("sign-up page is accessible and validates", async ({ page }) => {
  await page.goto("/sign-up");
  await expect(
    page.getByRole("heading", { name: /create your account/i }),
  ).toBeVisible();
  await expectNoSeriousViolations(page);

  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page.getByText("Enter your name")).toBeVisible();
  await expect(page.getByText("Enter a valid email")).toBeVisible();
  await expect(page.getByText("Use at least 8 characters")).toBeVisible();
});

test("sign-in page is accessible and validates", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(
    page.getByRole("heading", { name: /welcome back/i }),
  ).toBeVisible();
  await expectNoSeriousViolations(page);

  await page
    .getByRole("main")
    .getByRole("button", { name: /^sign in$/i })
    .click();
  await expect(page.getByText("Enter a valid email")).toBeVisible();
  await expect(page.getByText("Enter your password")).toBeVisible();
});

test("guests are redirected from protected pages", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount/);
});
