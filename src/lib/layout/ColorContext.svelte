<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import type { ContainProps } from "$lib/types";
  import { elementProps } from "$lib/util";
  import { colorContextVars, type ColorContextValue } from "$lib/colorContext";

  type Props = ContainProps<
    HTMLAttributes<HTMLDivElement>,
    {
      /** Recolor `primary` for everything inside: the fill pair
          (`--primary-bg`/`-fg`), the text tone and the heading tint.
          A color derives the pair, with a readable foreground:
          `primaryColor="#0033a0"`. A pair pins it exactly:
          `primaryColor={{ bg: "#0033a0", fg: "#ffd100" }}` (omit `fg` and it
          is derived from `bg`). */
      primaryColor?: ColorContextValue | null;
      secondaryColor?: ColorContextValue | null;
      infoColor?: ColorContextValue | null;
      successColor?: ColorContextValue | null;
      warningColor?: ColorContextValue | null;
      dangerColor?: ColorContextValue | null;
      children?: Snippet;
    }
  >;

  let {
    primaryColor = null,
    secondaryColor = null,
    infoColor = null,
    successColor = null,
    warningColor = null,
    dangerColor = null,
    children,
    class: className,
    ...restProps
  }: Props = $props();

  /* The caller's own `style` comes last, so a hand-tuned
     `--primary-bg`/`--primary-fg` set on this element still wins. */
  const ownVars = $derived(
    colorContextVars({
      primary: primaryColor,
      secondary: secondaryColor,
      info: infoColor,
      success: successColor,
      warning: warningColor,
      danger: dangerColor,
    }),
  );

  const el = $derived(elementProps(restProps, "color-context", [], ownVars));
</script>

<div class={["color-context", className]} {...el}>
  {@render children?.()}
</div>

<style>
  /* It draws nothing and takes no space: it exists to hold variables, which
     inherit through a display: contents element like any other. */
  .color-context {
    display: contents;
  }
</style>
