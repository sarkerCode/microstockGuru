import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { encodeRecipe } from "../../src/recipe/codec";
import { DEFAULT_RECIPE } from "../../src/recipe/schema";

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

test("pattern studio generates, exports, shares and remixes", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/studio/pattern");

  await expect(page.getByText("amber-otter-42").first()).toBeVisible();
  await page.getByRole("button", { name: "Next seed" }).click();
  await expect(page.getByText("amber-otter-43").first()).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PNG" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.png$/);

  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByText(/Share link copied|#r=/)).toBeVisible();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toContain("#r=");

  const code = encodeRecipe({ ...DEFAULT_RECIPE, seed: "remix-check-9" });
  await page.goto(`/studio/pattern#r=${code}`);
  await expect(page.getByText("remix-check-9").first()).toBeVisible();
});
