import { expect, test, type Locator } from "@playwright/test";

const route = "/svelte-contain-css/tests/legacy-layout";
const widths = (pane: Locator) =>
  pane.evaluate((element) => ({
    left: element.querySelector(".left")!.getBoundingClientRect().width,
    right: element.querySelector(".right")!.getBoundingClientRect().width,
    outer: element.getBoundingClientRect().width,
    scroll: element.scrollWidth,
  }));

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 820 });
  await page.goto(route);
  await expect(page.getByTestId("split-host")).toHaveAttribute("data-ready", "true");
});

test("SplitPane keeps fixed widths and proportions across host resizes", async ({ page }) => {
  const host = page.getByTestId("split-host");
  const fixed = page.getByTestId("fixed");
  const ratio = page.getByTestId("ratio");
  const separator = fixed.getByRole("separator", { name: "Resize the preview" });
  await expect(fixed).toHaveClass(/fixture-split/);
  await expect(fixed).toHaveCSS("padding", "7px");
  await expect(fixed).toHaveCSS("column-gap", "16px");
  await expect(fixed).not.toHaveAttribute("leftWidth");

  await separator.press("ArrowRight");
  await ratio.getByRole("separator").press("ArrowLeft");
  const fixedInitial = await widths(fixed);
  const ratioInitial = await widths(ratio);
  const fraction = ratioInitial.left / (ratioInitial.left + ratioInitial.right);

  for (const width of [800, 1000, 720]) {
    await host.evaluate((element, size) => { element.style.width = `${size}px`; }, width);
    const f = await widths(fixed);
    const r = await widths(ratio);
    expect(Math.abs(f.left - fixedInitial.left)).toBeLessThan(1);
    expect(Math.abs(r.left / (r.left + r.right) - fraction)).toBeLessThan(0.002);
    expect(f.scroll).toBeLessThanOrEqual(f.outer);
  }

  const handle = (await separator.boundingBox())!;
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x - 400, handle.y + handle.height / 2);
  await page.mouse.up();
  expect((await widths(fixed)).left).toBeCloseTo(32, 0);

  await host.evaluate((element) => { element.style.width = "400px"; });
  await expect(separator).toBeHidden();
  await host.evaluate((element) => { element.style.width = "800px"; });
  await expect(separator).toBeVisible();
  expect((await widths(fixed)).left).toBeCloseTo(32, 0);
});

test("Sidebar rail reflows content while an overlay shares bound state and floats", async ({ page }) => {
  const rail = page.getByRole("button", { name: "Hide navigation" });
  const railContent = page.getByTestId("rail-content");
  const railX = (await railContent.boundingBox())!.x;
  await rail.click();
  await expect(page.getByRole("button", { name: "Show navigation" })).toHaveAttribute("aria-expanded", "false");
  await expect.poll(async () => (await railContent.boundingBox())!.x).toBeLessThan(railX - 120);
  await expect(page.getByRole("link", { name: "Navigation" })).toBeHidden();

  const panel = page.getByTestId("filter-sheet");
  const overlay = page.getByTestId("overlay-content");
  const overlayBefore = await overlay.boundingBox();
  await expect(panel).toHaveClass(/filters/);
  await expect(panel.getByRole("button", { name: "Filter results" })).toBeHidden();
  await panel.getByRole("button", { name: "Show filters" }).click();
  await expect(page.getByTestId("sheet-open")).toHaveText("true");
  await expect(panel.locator(".content")).toHaveCSS("width", "168px");
  await expect(panel.locator(".content")).toHaveCSS("opacity", "1");
  expect(await overlay.boundingBox()).toEqual(overlayBefore);

  await page.getByRole("button", { name: "Toggle filters externally" }).click();
  await expect(panel.getByRole("button", { name: "Show filters" })).toHaveAttribute("aria-expanded", "false");
});

test("sticky Sidebar follows the viewport and scrolls its own content", async ({ page }) => {
  const sidebar = page.getByTestId("sticky-sheet");
  await sidebar.getByRole("button", { name: "Expand sidebar" }).click();
  await sidebar.evaluate((element) => {
    window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY + 400);
  });
  const panel = sidebar.locator(".content");
  await expect.poll(async () => Math.round((await panel.boundingBox())!.y)).toBe(20);
  const sizing = await panel.evaluate((element) => ({
    height: element.clientHeight,
    scroll: element.scrollHeight,
  }));
  expect(sizing.height).toBeLessThanOrEqual(240);
  expect(sizing.scroll).toBeGreaterThan(sizing.height);
});

test("compact right Sidebar opens from the Page header without widening the document", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 });
  const host = page.getByTestId("compact-page");
  const header = (await host.locator("header").boundingBox())!;
  const open = host.getByRole("button", { name: "Show Page tools" });
  const button = (await open.boundingBox())!;
  expect(Math.abs(button.y + button.height / 2 - (header.y + header.height / 2))).toBeLessThan(2);
  expect(Math.abs(button.x + button.width - (header.x + header.width))).toBeLessThan(2);
  await open.click();
  await expect(host.getByRole("button", { name: "Hide Page tools" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});

test("Page adds safe-area decoration without overriding consumer positioning and pseudo-elements", async ({ page, context }) => {
  await page.addStyleTag({ content: ".page > header { padding-top: 16px !important; }" });
  await page.getByRole("button", { name: "Replace header and footer" }).click();
  await expect(page.getByTestId("plain-header")).not.toHaveAttribute("data-contain-page-safe-start", "");
  await expect(page.getByTestId("plain-header")).toHaveCSS("position", "static");

  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", {
    insets: { top: 47, bottom: 34, left: 0, right: 0 },
  });
  await page.reload();
  await expect(page.getByTestId("split-host")).toHaveAttribute("data-ready", "true");

  for (const edge of ["header", "footer"]) {
    const part = page.getByTestId(`custom-${edge}`);
    await expect(part).toHaveCSS("position", "sticky");
    expect(await part.evaluate((element) => getComputedStyle(element, "::before").content)).toBe('"BRAND"');
    expect(await part.evaluate((element) => getComputedStyle(element, "::after").content)).toBe('"END"');
  }
  await page.getByRole("button", { name: "Replace header and footer" }).click();
  await expect(page.getByTestId("plain-header")).toHaveAttribute("data-contain-page-safe-start", "");
  await expect(page.getByTestId("plain-footer")).toHaveAttribute("data-contain-page-safe-end", "");
  expect(await page.getByTestId("plain-header").evaluate((element) => getComputedStyle(element, "::before").height)).toBe("47px");
  expect(await page.getByTestId("plain-footer").evaluate((element) => getComputedStyle(element, "::after").height)).toBe("34px");
});
