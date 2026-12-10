<script lang="ts">
  import { elementProps } from "$lib/util";
  import { surfaceVars } from "$lib/surfaceVars";
  import { COLOR_VARS } from "$lib/styleProps";

  export let primary = false;
  export let secondary = false;
  export let bg: string | null = null;
  export let fg: string | null = null;
  export let padding: string | null = null;
  export let width: string | null = null;
  export let height: string | null = null;
  export let marginBottom: string | null = null;
  export let marginTop: string | null = null;
  export let justify:
    | "center"
    | "space-between"
    | "space-around"
    | "space-evenly"
    | "start"
    | "end"
    | null = null;
  export let align: "center" | "start" | "end" | "stretch" | null = null;
  export let marginBlock: string | null = null;
  export let marginInline: string | null = null;

  const styleProps = [
    ...COLOR_VARS,
    "padding",
    "width",
    "height",
    "justify",
    "align",
    "marginTop",
    "marginBottom",
    "marginBlock",
    "marginInline",
  ];

  $: ({ class: className = "", ...rest } = $$restProps);
  $: variantStyle = primary
    ? surfaceVars("primary", "bar")
    : secondary
      ? surfaceVars("secondary", "bar")
      : "";
  $: attrs = elementProps(
    { ...rest, bg, fg, padding, width, height, justify, align, marginTop, marginBottom, marginBlock, marginInline },
    "bar",
    styleProps,
    variantStyle,
  );
</script>

<div class="bar {className}" {...attrs}>
  <slot />
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .bar {
    display: flex;
    align-items: var(--bar-align, center);
    justify-content: var(--bar-justify, space-between);
    padding: var-with-fallbacks(--padding, bar, 8px);
    border-bottom: var(
      --bar-border-bottom,
      var-with-fallbacks(--border-width, bar, 1px)
        var-with-fallbacks(--border-style, bar, 1px)
        var-with-fallbacks(--border-color, bar, 1px)
    );
    border-top: var(
      --bar-border-top,
      var-with-fallbacks(--border-width, bar, 1px)
        var-with-fallbacks(--border-style, bar, 1px)
        var-with-fallbacks(--border-color, bar, 1px)
    );
    margin-block: var(--bar-margin-block, var(--bar-margin-top, 0) var(--bar-margin-bottom, 1em));
    margin-inline: var(--bar-margin-inline, 0);
    min-height: var(--bar-min-height);
    height: var(--bar-height, 3em);
    max-height: var(--bar-max-height);
    @include color-props(bar, container, surface);
    @include heading-color-reset;
    gap: var-with-fallbacks(--gap, bar, 8px);
  }

  .bar :global(h1),
  .bar :global(h2),
  .bar :global(h3),
  .bar :global(h4),
  .bar :global(h5),
  .bar :global(h6) {
    margin-block-start: 0 !important;
    margin-block-end: 0 !important;
    @include color-props(bar, container, surface, $family: false);
  }

  @include when-small {
    .bar {
      padding: var(--bar-padding-small, #{var-with-fallbacks(--padding, bar, 8px)});
      gap: var(--bar-gap-small, #{var-with-fallbacks(--gap, bar, 8px)});
      min-height: var(--bar-min-height-small, var(--bar-min-height, 0));
      height: var(--bar-height-small, var(--bar-height, 3em));
    }
  }
</style>
