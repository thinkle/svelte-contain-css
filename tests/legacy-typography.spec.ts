import { expect, test, type Locator } from "@playwright/test";

const path = "/svelte-contain-css/tests/legacy-typography";

async function color(locator: Locator, pseudo?: string) {
  return locator.evaluate((element, pseudo) => {
    const context = document.createElement("canvas").getContext("2d")!;
    context.fillStyle = getComputedStyle(element, pseudo).color;
    context.fillRect(0, 0, 1, 1);
    return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }, pseudo);
}

test("nested heading and text tones follow their nearest context", async ({ page }) => {
  await page.goto(path);
  await expect(page.getByTestId("plain")).toHaveCSS("max-width", "none");
  expect(await color(page.getByTestId("nested"))).toEqual([128, 128, 255]);
  const tone = page.getByTestId("tone");
  await expect(tone).toHaveClass(/\bflag\b/);
  await expect(tone).toHaveCSS("font-weight", "700");
  expect(await color(tone)).toEqual([255, 128, 128]);
  expect(await color(page.getByTestId("hero-heading"))).toEqual([255, 255, 0]);
  expect(await color(page.getByTestId("hero-paragraph"), "::first-letter")).toEqual([255, 255, 255]);
});

test("prose keeps its measure and direct figures get the wide column", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(path);

  const figure = page.getByTestId("figure");
  const paragraph = page.getByTestId("paragraph");
  await expect(paragraph).toHaveCSS("max-width", "480px");
  expect((await figure.boundingBox())!.width).toBeGreaterThan((await paragraph.boundingBox())!.width + 300);
  await expect(figure).toHaveCSS("margin-top", "24px");
  const demo = page.locator("section").filter({ has: page.locator(".demo-with-code") }).first();
  await expect(demo).toHaveCSS("margin-top", "24px");
  await expect(paragraph.getByRole("link", { name: "Ordinary link" })).toHaveCSS("text-decoration-line", "underline");
  await expect(paragraph.getByRole("button", { name: "Button link" })).toHaveCSS("text-decoration-line", "none");

  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.locator("#prose").evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(390);
});
