import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/svelte-contain-css/tests/legacy-select-form");
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true");
});

test("legacy Select filters and selects across dynamic option updates", async ({ page }) => {
  const select = page.locator(".dropdown-wrapper .dropdown-menu > button");
  const menu = page.getByRole("menu");
  const selectedValue = page.getByTestId("selection");
  const target = menu.getByRole("menuitemradio", { name: /long target label/i });

  await select.click();
  await expect(select).toHaveAttribute("aria-expanded", "true");
  await expect(menu.getByRole("menuitemradio", { name: "First option" })).toBeChecked();
  await expect(menu.getByRole("menuitemradio", { name: "Disabled option" })).toBeDisabled();

  await page.keyboard.type("target");
  await expect(target).toBeFocused();
  await expect(menu.getByRole("menuitemradio", { name: "First option" })).toBeHidden();
  await target.click();
  await expect(selectedValue).toHaveText("target");
  await expect(select).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeHidden();

  await page.getByRole("button", { name: "Rename target" }).click();
  await expect(select).toHaveText(/renamed target label/i);
  const label = select.locator(".select-dropdown-label");
  await expect(label).toHaveCSS("overflow-x", "clip");
  expect(await label.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);

  await page.getByRole("button", { name: "Toggle extra option" }).click();
  await select.click();
  await expect(menu.getByRole("menuitemradio", { name: "Extra option" })).toHaveCount(0);
  await expect(menu.getByRole("menuitemradio", { name: /renamed target/i })).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(select).toBeFocused();

  await page.getByRole("button", { name: "Toggle extra option" }).click();
  await select.click();
  await menu.getByRole("menuitemradio", { name: "Extra option" }).click();
  await expect(selectedValue).toHaveText("extra");
  await expect(menu).toBeHidden();
});

test("legacy form defaults update through nested providers", async ({ page }) => {
  const item = page.getByTestId("nested-form-item");
  const notes = page.getByRole("textbox", { name: "Notes" });
  await expect(item).toHaveClass(/layout-side/);
  await expect(item).not.toHaveClass(/collapse-side|globalInputStyles/);

  await page.getByRole("button", { name: "Change form layout" }).click();
  await expect(item).toHaveClass(/layout-above/);
  await expect(item).not.toHaveClass(/collapse-side|globalInputStyles/);
  const originalHeight = (await notes.boundingBox())!.height;

  const text = Array.from({ length: 8 }, (_, index) => `Line ${index + 1}`).join("\n");
  await notes.fill(text);
  await expect.poll(async () => (await notes.boundingBox())?.height ?? 0).toBeGreaterThan(originalHeight);
  await expect(page.getByTestId("bound-notes")).toHaveText(/Line 1.*Line 8/s);
});
