import { test, expect } from "@playwright/test";

/**
 * vars/code.css clears every token's fill, so a token's ink has to come
 * from the code around it. On the bare defaults a comment's chain used to
 * fall through to --secondary-fg -- the near-white ink for a filled
 * secondary accent -- and the comment vanished on a light page.
 */

/* Lightness 0..1 of rgb(...), color(srgb ...) or oklab/oklch(...). */
const lightness = (color: string) => {
  const ok = color.match(/ok(?:lab|lch)\(([\d.]+)/);
  if (ok) return Number(ok[1]);
  const srgb = color.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/);
  const rgb = color.match(/rgba?\((\d+), (\d+), (\d+)/);
  const ch = srgb ? srgb.slice(1, 4).map(Number) : rgb!.slice(1, 4).map((n) => Number(n) / 255);
  return Math.max(...ch);
};

test("a code comment is a muted form of the code's text, not an accent's ink", async ({ page }) => {
  await page.goto("/svelte-contain-css/tests/code-tokens");
  await page.waitForLoadState("networkidle");
  const comment = page.getByTestId("code").locator(".token.comment").first();
  // Code loads its highlighter lazily; a cold dev server compiles it first.
  await expect(comment).toBeVisible({ timeout: 30_000 });
  const { code, ink } = await comment.evaluate((e) => ({
    code: getComputedStyle(e.closest(".code")!).color,
    ink: getComputedStyle(e).color,
  }));
  // Dark code text on the light default page: the comment is dark too.
  expect(lightness(code)).toBeLessThan(0.3);
  expect(lightness(ink)).toBeLessThan(0.3);
  expect(ink).not.toBe(code);
});
