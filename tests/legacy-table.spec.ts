import { expect, test, type Locator } from "@playwright/test";

const heading = ".fixed-table-head > thead > tr:last-child > th";
const row = ".scrolling-table-body > tbody:not(.column-ruler) > tr:first-child > *";

function boundaries(table: Locator, selector: string) {
  return table.locator(selector).evaluateAll((cells) =>
    cells.map((cell) => {
      const { left, width } = cell.getBoundingClientRect();
      return { left, width };
    }),
  );
}

async function columnsAligned(table: Locator) {
  const header = await boundaries(table, heading);
  const body = await boundaries(table, row);
  return header.length > 0 && header.length === body.length &&
    header.every((cell, index) =>
      Math.abs(cell.left - body[index].left) <= 1.5 &&
      Math.abs(cell.width - body[index].width) <= 1.5,
    );
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await page.goto("/svelte-contain-css/tests/legacy-table");
  await page.waitForLoadState("networkidle");
});

test("the ruler follows a same-width reorder and keeps its header copy inert", async ({ page }) => {
  const table = page.getByTestId("reorder");
  await expect.poll(() => columnsAligned(table)).toBe(true);
  const before = await boundaries(table, heading);
  expect(before[0].width).toBeGreaterThan(before[1].width);
  const body = table.locator(".scrolling-table-body");
  const tableWidth = () => body.evaluate((el) => el.getBoundingClientRect().width);
  const originalWidth = await tableWidth();

  await page.getByRole("button", { name: "Swap columns" }).click();
  await expect.poll(async () => {
    const columns = await boundaries(table, heading);
    return columns[0].width < columns[1].width;
  }).toBe(true);
  expect(Math.abs((await tableWidth()) - originalWidth)).toBeLessThanOrEqual(1);
  await expect.poll(() => columnsAligned(table)).toBe(true);

  await page.getByRole("button", { name: "Narrow table" }).click();
  await expect.poll(tableWidth).toBeLessThan(originalWidth - 100);
  await expect.poll(() => columnsAligned(table)).toBe(true);

  const measuringHead = body.locator("thead");
  await expect(measuringHead).toHaveAttribute("inert", "");
  await expect(measuringHead).toHaveAttribute("aria-hidden", "true");
  await expect(table.getByRole("button", { name: "Grade", exact: true })).toHaveCount(1);
});

test("the sticky table owns horizontal overflow and keeps frozen columns aligned", async ({ page }) => {
  const panel = page.getByTestId("panel");
  const headStrip = panel.locator(".table-head-strip");
  const bodyStrip = panel.locator(".table-body-strip");
  await panel.getByRole("button", { name: "Export roster" }).click({ trial: true });
  await page.getByRole("button", { name: "Add columns" }).click();
  await expect.poll(() => columnsAligned(panel)).toBe(true);
  const before = await boundaries(panel, heading);

  await bodyStrip.evaluate((el) => (el.scrollLeft = 300));
  await expect.poll(() => headStrip.evaluate((el) => el.scrollLeft)).toBe(300);
  await expect.poll(() => columnsAligned(panel)).toBe(true);
  const after = await boundaries(panel, heading);
  expect(Math.abs(after[0].left - before[0].left)).toBeLessThanOrEqual(2);
  expect(after[4].left - before[4].left).toBeCloseTo(-300, 0);
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);

  await page.getByRole("button", { name: "Toggle freezing" }).click();
  await expect(panel.locator("[data-contain-frozen]")).toHaveCount(0);

  await page.getByRole("button", { name: "Remove extra columns" }).click();
  await expect(panel.locator(".column-ruler td")).toHaveCount(3);
  await expect.poll(() => columnsAligned(panel)).toBe(true);
});

test("the header sticks inside the table scroller on a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 430, height: 800 });
  await page.getByRole("button", { name: "Add columns" }).click();
  const panel = page.getByTestId("panel");
  const table = panel.locator(".scrolling-table");
  const bodyStrip = table.locator(".table-body-strip");
  await expect.poll(() => columnsAligned(panel)).toBe(true);
  await bodyStrip.evaluate((el) => (el.scrollLeft = 300));
  await table.evaluate((el) => (el.scrollTop = 100));
  await expect.poll(() => table.evaluate((el) => el.scrollTop)).toBe(100);
  await expect.poll(() => table.locator(".table-head-sticky").evaluate((head) =>
    Math.abs(head.getBoundingClientRect().top - head.parentElement!.getBoundingClientRect().top),
  )).toBeLessThanOrEqual(1);
  await expect.poll(() => columnsAligned(panel)).toBe(true);
});
