<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  interface $$Props extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
    primary?: boolean;
    secondary?: boolean;
    info?: boolean;
    success?: boolean;
    warning?: boolean;
    danger?: boolean;
    muted?: boolean;
    bold?: boolean;
    italic?: boolean;
    color?: string;
    amount?: string;
  }

  export let primary = false;
  export let secondary = false;
  export let info = false;
  export let success = false;
  export let warning = false;
  export let danger = false;
  export let muted = false;
  export let bold = false;
  export let italic = false;
  export let color: string | undefined = undefined;
  /** Percentage of the target color, e.g. "25%". */
  export let amount: string | undefined = undefined;

  // Choose one tone deterministically; explicit color takes precedence.
  $: tone = Object.entries({ danger, warning, success, info, primary, secondary, muted })
    .find(([, selected]) => selected)?.[0] ?? null;
  $: target = color ?? (tone ? `var(--${tone}-color)` : null);
  $: share =
    amount ??
      (tone && color === undefined
        ? `var(--${tone}-text-amount, var(--text-amount, 50%))`
        : "var(--text-amount, 50%)");
  $: foreground = textColor(target, share, tone, color !== undefined || amount !== undefined);

  function textColor(
    target: string | null,
    share: string,
    tone: string | null,
    explicit: boolean,
  ) {
    if (!target) return "inherit";
    // currentColor in the color property means the inherited foreground.
    const mixed = `color-mix(in srgb, currentColor, ${target} ${share})`;
    if (explicit || !tone) return mixed;
    return `var(--${tone}-text-fg, ${mixed})`;
  }
</script>

<span {...$$restProps} class:bold class:italic style:color={foreground}>
  <slot />
</span>

<style>
  .bold {
    font-weight: bold;
  }

  .italic {
    font-style: italic;
  }
</style>
