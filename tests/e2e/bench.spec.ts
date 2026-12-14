import { expect, test } from "@playwright/test";

test("1024 reference scene renders and reports a median", async ({ page }) => {
  await page.goto("/bench");

  const output = page.getByTestId("bench-ms");
  await expect(output).not.toHaveText("...", { timeout: 30_000 });

  const text = await output.textContent();
  console.log(`1024² reference scene, median render: ${text}`);
  expect(text).toMatch(/\d+(\.\d+)? ms/);
});
