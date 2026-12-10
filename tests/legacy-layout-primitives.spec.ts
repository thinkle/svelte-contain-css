import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/svelte-contain-css/tests/legacy-layout-primitives");
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true");
});

test("layout controls adapt to a narrow container and Card keeps explicit dimensions", async ({ page }) => {
  const stack = page.getByTestId("stack");
  await expect(stack).toHaveClass(/custom-stack/);
  await expect(stack).toHaveCSS("gap", "8px");
  await expect(stack).toHaveCSS("color", "rgb(255, 0, 0)");
  await expect(page.getByTestId("inline")).toHaveCSS("flex-direction", "column");
  await expect(page.getByTestId("grid-row")).toHaveCSS("grid-column", "1 / -1");
  await expect(page.getByTestId("grid").locator(".tile").filter({ hasText: "First tile" })).toHaveCSS("width", "160px");
  const card = page.getByTestId("card");
  await expect(card).toHaveCSS("width", "230px");
  await expect(card).toHaveCSS("height", "140px");
  await expect(card.locator("section")).toHaveCSS("overflow-y", "auto");
});

test("a Card role colors its body, header, and footer", async ({ page }) => {
  const colors = await page.getByTestId("card-role").locator("header, section, footer").evaluateAll(
    (nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor),
  );
  expect(new Set(colors).size).toBe(1);
  expect(colors[0]).not.toBe("rgba(0, 0, 0, 0)");
});

test("menu wraps and filters text without revealing hidden rows", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Choose fruit" });
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator(".dropdown-container:popover-open");
  const apple = menu.getByRole("button", { name: "Red apple" });
  const pear = menu.getByRole("button", { name: /^Green pear/ });
  await expect(pear).toHaveCSS("white-space", "normal");
  await expect(pear).toHaveCSS("text-transform", "none");
  await page.keyboard.type("pear");
  await expect(pear).toBeFocused();
  await expect(apple).toBeHidden();
  await expect(menu.getByText("Hidden pear")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(apple).toBeVisible();
  await expect(menu.getByText("Hidden pear")).toBeHidden();
});

test("Page exposes its scrolling content to descendants", async ({ page }) => {
  const outside = page.getByRole("button", { name: "Outside Page" });
  await outside.click();
  await expect(outside).toHaveAttribute("data-scroller", "none");

  const back = page.getByRole("button", { name: "Back to top" });
  const scroller = page.locator(".page .content");
  await back.scrollIntoViewIfNeeded();
  await expect.poll(() => scroller.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await back.click();
  await expect(back).toHaveAttribute("data-scroller", "page");
  await expect.poll(() => scroller.evaluate((node) => node.scrollTop)).toBe(0);
});
