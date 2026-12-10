import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/svelte-contain-css/tests/legacy-controls");
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true");
});

test("grouped radios skip disabled options and legacy bindings update", async ({ page }) => {
  const left = page.getByRole("radio", { name: "Left" });
  const right = page.getByRole("radio", { name: "Right" });
  await expect(left).toBeChecked();
  await left.focus();
  await left.press("ArrowRight");
  await expect(right).toBeFocused();
  await expect(right).toBeChecked();
  await expect(page.getByTestId("alignment")).toHaveText("right");

  const bold = page.getByRole("button", { name: "Bold" });
  await bold.press("Space");
  await expect(bold).toHaveAttribute("aria-pressed", "true");
});

test("form fields bind and progress and removable tags expose names", async ({ page }) => {
  const notes = page.getByRole("textbox", { name: "Notes" });
  await notes.fill("A legacy form");
  await expect(page.getByTestId("notes")).toHaveText("A legacy form");
  await expect(page.getByRole("progressbar", { name: "Upload" })).toHaveAttribute("value", "4");
  const remove = page.getByRole("button", { name: "Remove draft" });
  await remove.press("Enter");
  await expect(remove).toBeHidden();
});
