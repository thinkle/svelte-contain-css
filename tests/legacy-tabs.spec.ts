import { expect, test, type Locator } from "@playwright/test";

const route = "/svelte-contain-css/tests/legacy-tabs";

function backgroundPixel(control: Locator) {
  return control.evaluate((element) => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d")!;
    context.fillStyle = getComputedStyle(element).backgroundColor;
    context.fillRect(0, 0, 1, 1);
    return Array.from(context.getImageData(0, 0, 1, 1).data);
  });
}

test("legacy tabs scroll, wrap, and move actions above the strip on phones", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 700 });
  await page.goto(route);
  await page.waitForLoadState("networkidle");
  const tabs = page.getByTestId("scrolling-tabs");
  const strip = tabs.locator(".bar");
  const actions = tabs.locator(".tab-actions");

  await expect(strip).toHaveCSS("background-color", "rgb(24, 44, 64)");
  await expect(tabs.getByRole("button", { name: "Overview", exact: true }))
    .toHaveCSS("background-color", "rgb(24, 44, 64)");
  await expect.poll(() => strip.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(tabs).toHaveCSS("flex-direction", "row");

  await page.getByLabel("Wrap tabs").check();
  await expect(strip).toHaveCSS("flex-wrap", "wrap");
  await expect.poll(() => strip.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

  await page.setViewportSize({ width: 390, height: 700 });
  await expect(tabs).toHaveCSS("flex-direction", "column-reverse");
  expect((await actions.boundingBox())!.y).toBeLessThan((await strip.boundingBox())!.y);
});

test("tab close actions leave selection alone and the underline follows selection", async ({ page }) => {
  await page.goto(route);
  await page.waitForLoadState("networkidle");
  const tabs = page.getByTestId("scrolling-tabs");
  const indicator = tabs.locator(".tab-indicator");
  const overview = tabs.getByRole("button", { name: "Overview", exact: true });
  const comparison = tabs.getByRole("button", { name: "A detailed comparison", exact: true });

  await expect(indicator).toBeVisible();
  await expect(indicator).toHaveCSS("height", "2px");
  await indicator.evaluate((element) => {
    element.addEventListener("transitionstart", (event) => {
      if (event.propertyName === "transform") element.dataset.animated = "true";
    });
  });
  const start = await indicator.boundingBox();
  await comparison.click();
  await expect(comparison).toHaveAttribute("aria-pressed", "true");
  await expect(indicator).toHaveAttribute("data-animated", "true");
  const closable = comparison.locator("..");
  await expect.poll(async () => Math.abs(
    (await indicator.boundingBox())!.width - (await closable.boundingBox())!.width
  )).toBeLessThan(1);
  expect((await indicator.boundingBox())!.x).not.toBe(start!.x);

  await overview.press("Delete");
  await expect(overview).toBeVisible();
  await tabs.getByRole("button", { name: "Close Latest activity" }).click();
  await expect(page.getByText("Closed: Latest activity", { exact: true })).toBeVisible();
  await expect(comparison).toHaveAttribute("aria-pressed", "true");
  await tabs.getByRole("button", { name: "Settings", exact: true }).click({ button: "middle" });
  await expect(page.getByText("Closed: Latest activity, Settings", { exact: true })).toBeVisible();
  await comparison.press("Delete");
  await expect(overview).toHaveAttribute("aria-pressed", "true");
  await tabs.getByRole("button", { name: "Close Overview" }).click();
  await expect(indicator).toBeHidden();
});

test("legacy change events and MiniButton variables work with the new controls", async ({ page }) => {
  await page.goto(route);
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("button", { name: "First", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Second", exact: true }).click();
  await expect(page.getByText("Changed: second", { exact: true })).toBeVisible();

  const circle = page.getByRole("button", { name: "Legacy circle size" });
  await expect(circle).toHaveCSS("width", "32px");
  await expect.poll(() => backgroundPixel(circle)).toEqual([18, 42, 72, 255]);
  await expect(circle).toHaveCSS("border-radius", "8px");
  const largerCircle = page.getByRole("button", { name: "New circle size" });
  await expect(largerCircle).toHaveCSS("width", "40px");
  await expect.poll(() => backgroundPixel(largerCircle)).toEqual([48, 62, 96, 255]);
  await expect(page.getByRole("button", { name: "Mini button" })).toHaveCSS("width", "32px");
  await circle.click();
  await expect(page.getByText("Submitted: false", { exact: true })).toBeVisible();
});
