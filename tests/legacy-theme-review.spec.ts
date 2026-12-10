import { expect, test } from "@playwright/test";

test("theme reviews expose all scenarios and preserve the selected one when switching themes", async ({ page }) => {
  await page.goto("/svelte-contain-css/review/defaults#scenario=layout-workbench");
  await expect(page.getByRole("heading", { name: "Container Store field report" })).toBeVisible();

  const scenario = page.getByRole("combobox", { name: "Scenario", exact: true });
  await expect(scenario.locator("option")).toHaveCount(7);
  await scenario.selectOption("blog-mockup");
  await expect(page).toHaveURL(/#scenario=blog-mockup$/);
  await expect(page.getByRole("heading", { name: "The Tidy Shelf", exact: true })).toBeVisible();

  await page.locator('nav[aria-label="Theme review navigation"] .dropdown-menu > button').click();
  await page.getByRole("link", { name: "Dark", exact: true }).click();
  await expect(page).toHaveURL(/\/review\/dark#scenario=blog-mockup$/);
  await expect(scenario).toHaveValue("blog-mockup");
});

test("the custom theme editor ships with the legacy docs", async ({ page }) => {
  await page.goto("/svelte-contain-css/theming");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Custom Theming");
});
