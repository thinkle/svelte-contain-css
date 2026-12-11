import { expect, test } from "@playwright/test";

/*
  <Inline wrap> used to emit --inline-wrap: true, which is not a flex-wrap
  value, so the row computed to nowrap: the bare prop did the opposite of
  what it says. A boolean now maps to wrap / nowrap.
*/

const ROUTE = "/svelte-contain-css/tests/inline-wrap";

async function flexWrap(page, testid: string) {
  return page
    .locator(`[data-testid="${testid}"] .inline`)
    .evaluate((el) => getComputedStyle(el).flexWrap);
}

test("Inline wraps by default", async ({ page }) => {
  await page.goto(ROUTE);
  expect(await flexWrap(page, "default")).toBe("wrap");
});

test("a bare wrap prop wraps", async ({ page }) => {
  await page.goto(ROUTE);
  expect(await flexWrap(page, "bare")).toBe("wrap");
});

test("wrap={false} keeps one line", async ({ page }) => {
  await page.goto(ROUTE);
  expect(await flexWrap(page, "false")).toBe("nowrap");
});

test("a string value still passes through", async ({ page }) => {
  await page.goto(ROUTE);
  expect(await flexWrap(page, "string")).toBe("nowrap");
});
