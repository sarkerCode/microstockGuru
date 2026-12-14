import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("calendar renders without serious accessibility issues", async ({
  page,
}) => {
  await page.goto("/calendar");
  await expect(
    page.getByRole("heading", { name: "Event Calendar" }),
  ).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["serious", "critical"].includes(violation.impact ?? ""),
  );

  expect(serious).toEqual([]);
});

test("favorites persist across reloads", async ({ page }) => {
  await page.goto("/calendar");

  await page
    .getByRole("button", { name: "Favorite New Year's Day" })
    .click();
  await expect(
    page.getByRole("button", { name: "Unfavorite New Year's Day" }),
  ).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(
    page.getByRole("button", { name: "Unfavorite New Year's Day" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Next favorite")).toBeVisible();
});

test("filters compose and reset", async ({ page }) => {
  await page.goto("/calendar");

  const search = page.getByLabel("Search");
  await search.fill("easter");
  await expect(page.getByText("Easter Sunday")).toBeVisible();
  await expect(page.getByText("Christmas", { exact: true })).toHaveCount(0);

  // Category toggle: turn off every category except the search term's.
  await page.getByRole("button", { name: "shopping" }).click();
  await expect(page.getByText("Easter Sunday")).toBeVisible();

  // Year tabs re-resolve dates.
  await page.getByRole("button", { name: "2027" }).click();
  await expect(page.getByText(/shown in 2027/)).toBeVisible();

  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(search).toHaveValue("");
  await expect(page.getByText("Christmas", { exact: true })).toBeVisible();
});

test("event details open from the keyboard and close with Escape", async ({
  page,
}) => {
  await page.goto("/calendar");

  const trigger = page.getByRole("button", {
    name: "New Year's Day",
    exact: true,
  });
  await trigger.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Upload")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
