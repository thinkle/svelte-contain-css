import { expect, test, type Page } from "@playwright/test";

/**
 * `primary` can be changed anywhere, and what is inside follows.
 * See docs/color-roles.md. Fixtures: /svelte-contain-css/tests/primary-cascade
 */

type Rgb = number[];

async function paint(page: Page, testid: string, selector: string | null, prop: "color" | "backgroundColor"): Promise<Rgb> {
  return page.evaluate(
    ([id, sel, p]) => {
      const scope = document.querySelector(`[data-testid="${id}"]`);
      const el = sel ? scope?.querySelector(sel) : scope;
      if (!el) throw new Error(`not found: ${id} ${sel}`);
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = getComputedStyle(el)[p as "color"];
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
    },
    [testid, selector, prop] as const,
  );
}

const mix = (a: Rgb, b: Rgb, share: number) => a.map((v, i) => v + (b[i] - v) * share);

function near(actual: Rgb, expected: Rgb, tol = 2) {
  const ok = actual.every((v, i) => Math.abs(v - expected[i]) <= tol);
  expect(ok, `${actual} ≈ ${expected.map(Math.round)}`).toBe(true);
}

const luminance = ([r, g, b]: Rgb) => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const INDIGO = [57, 73, 171]; // the default --primary-color
const SEAGREEN = [46, 139, 87];
const DARK_GREEN = [0, 100, 60];

test.describe("primary cascade", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/svelte-contain-css/tests/primary-cascade");
    await page.waitForLoadState("networkidle");
  });

  test("text in primary is a mix against the surface it sits on", async ({ page }) => {
    near(await paint(page, "tone-on-dark", "h3", "color"), mix([255, 255, 255], INDIGO, 0.5));
    near(await paint(page, "tone-on-light", "h3", "color"), mix([0, 0, 0], INDIGO, 0.5));
    // <Text primary> and --primary-text-fg are the same color.
    near(await paint(page, "tone-on-dark", ".tone", "color"), await paint(page, "tone-on-dark", "h3", "color"));
  });

  test("text in primary follows a --primary-color set above it", async ({ page }) => {
    near(await paint(page, "tone-local", "h3", "color"), mix([238, 238, 238], SEAGREEN, 0.5));
  });

  test("a -bg/-fg pair set by hand is used as given", async ({ page }) => {
    near(await paint(page, "pair-given", null, "backgroundColor"), [0, 0, 255]);
    near(await paint(page, "pair-given", null, "color"), [255, 255, 0]);
  });

  test("setting only --primary-bg derives a readable --primary-fg from it", async ({ page }) => {
    const bg = await paint(page, "pair-bg-only", null, "backgroundColor");
    const fg = await paint(page, "pair-bg-only", null, "color");
    near(bg, [255, 221, 0]);
    expect(contrast(bg, fg), `fg ${fg} on bg ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  test("setting only --primary-color on an ancestor recolors primary inside it", async ({ page }) => {
    const bg = await paint(page, "accent-bar", null, "backgroundColor");
    const fg = await paint(page, "accent-bar", null, "color");
    near(bg, DARK_GREEN);
    expect(contrast(bg, fg), `fg ${fg} on bg ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  test("a local --primary-color also moves the heading tint", async ({ page }) => {
    const greenness = ([r, g]: Rgb) => g - r;
    const accent = greenness(await paint(page, "accent-heading", "h2", "color"));
    const normal = greenness(await paint(page, "default-heading", "h2", "color"));
    expect(accent).toBeGreaterThan(normal + 15);
  });

  test("a pin set deeper still wins over the accent above it", async ({ page }) => {
    near(await paint(page, "accent-pinned", null, "backgroundColor"), [200, 0, 0]);
    near(await paint(page, "accent-pinned", null, "color"), [255, 255, 255]);
  });

  test("a local accent does not retint the neutral palette", async ({ page }) => {
    near(
      await paint(page, "accent-card", null, "backgroundColor"),
      await paint(page, "default-card", null, "backgroundColor"),
    );
  });

  test("an explicit bg/fg is used verbatim", async ({ page }) => {
    near(await paint(page, "explicit", null, "backgroundColor"), [34, 34, 51]);
    near(await paint(page, "explicit", null, "color"), [238, 238, 238]);
  });
});
