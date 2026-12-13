/**
 * The style declarations that recolor semantic roles for a subtree.
 *
 * A role's `-bg` and `-fg` are derived from its `-color` once, on `:root`, and
 * every descendant inherits that result: setting `--primary-color` lower down
 * moves the things that read it where they are used (Text tones, heading tints)
 * but not the fill pair. This writes the derivation again at the element you
 * put it on, so everything below sees the new pair:
 *
 * ```svelte
 * <div style={colorContextVars({ primary: "#0033a0" })}> ...
 * ```
 *
 * It is three declarations per role, so it is also the recipe for plain CSS:
 *
 * ```css
 * .brand {
 *   --primary-color: #0033a0;
 *   --primary-bg: var(--primary-color);
 *   --primary-fg: oklch(from var(--primary-bg) …);   // the line below
 * }
 * ```
 *
 * `-fg` follows whatever `-bg` is on that element, so a `--primary-bg` you add
 * to the same element (a hand-tuned pair) wins and its text color follows it.
 */
export const COLOR_CONTEXT_ROLES = [
  "primary",
  "secondary",
  "info",
  "success",
  "warning",
  "danger",
] as const;

export type ColorContextRole = (typeof COLOR_CONTEXT_ROLES)[number];

/** Same expression as `--primary-fg` in vars/colors.css: light text below
    oklch L 0.58, else dark text no lighter than it needs to be. */
const FG_FROM_BG = (role: string) =>
  `oklch(from var(--${role}-bg) ` +
  `calc(0.98 * clamp(0, (0.58 - l) * 1000, 1) + (1 - clamp(0, (0.58 - l) * 1000, 1)) * clamp(0.15, l - 0.5, 0.32)) ` +
  `calc(c * 0.05 * clamp(0, (0.58 - l) * 1000, 1) + (1 - clamp(0, (0.58 - l) * 1000, 1)) * min(c * 1.2, 0.08)) h)`;

/** A role's setting: a color derives the whole pair; `{ bg, fg }` pins a
    hand-tuned pair (leave `fg` out to have it derived from `bg`). */
/** The role's text tone (`--primary-text-fg`, what `<Text primary>` reads):
    the nearest surface's foreground mixed toward the role's color. Surfaces
    compute it once, with the color they see, so text placed directly inside a
    ColorContext (no surface of its own in between) would keep the outer one.
    Same mix as color-props in sass/_color.scss, without the theme's exact
    pins: those were tuned for the theme's color, not this one. */
const TONE = (role: string) =>
  `--${role}-text-fg: var(--${role}-text-fg-override, color-mix(in srgb, var(--_color, currentColor), ` +
  `var(--${role}-color) var(--${role}-text-amount, var(--text-amount, 50%)))); `;

export type ColorContextValue = string | { bg: string; fg?: string };

export function colorContextVars(
  colors: Partial<Record<ColorContextRole, ColorContextValue | null | undefined>>,
): string {
  let out = "";
  for (const role of COLOR_CONTEXT_ROLES) {
    const value = colors[role];
    if (!value) continue;
    if (typeof value === "string") {
      out +=
        `--${role}-color: ${value}; ` +
        `--${role}-bg: var(--${role}-color); ` +
        `--${role}-fg: ${FG_FROM_BG(role)}; ` +
        TONE(role);
    } else {
      // --<role>-color follows the pinned bg so text tones and the heading
      // tint inside still lean toward it.
      out +=
        `--${role}-color: ${value.bg}; ` +
        `--${role}-bg: ${value.bg}; ` +
        `--${role}-fg: ${value.fg ?? FG_FROM_BG(role)}; ` +
        TONE(role);
    }
  }
  return out;
}
