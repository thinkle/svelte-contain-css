<script lang="ts">
  import { elementProps } from "$lib/util";

  export let fill = false;
  export let stretch = false;
  export let split = false;
  export let collapse = false;
  export let bg: string | null = null;
  export let fg: string | null = null;
  export let width: string | null = null;
  export let height: string | null = null;
  export let padding: string | null = null;
  export let margin: string | null = null;
  export let marginBlock: string | null = null;
  export let marginInline: string | null = null;
  export let borderRadius: string | null = null;
  export let gap: string | null = null;
  export let justify: string | null = null;
  export let align: string | null = null;
  export let wrap: string | null = null;
  let className = "";
  export { className as class };

  $: attributes = elementProps(
    { ...$$restProps, bg, fg, width, height, padding, margin, borderRadius, gap, justify, align, wrap, marginInline, marginBlock },
    "inline",
    ["bg", "fg", "width", "height", "padding", "margin", "borderRadius", "gap", "justify", "align", "wrap", "marginInline", "marginBlock"],
  );
</script>

<div
  {...attributes}
  class={["inline", className].filter(Boolean).join(" ")}
  class:fill
  class:stretch
  class:split
  class:collapse
>
  <slot />
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .inline {
    padding: var(--inline-padding, 0);
    margin: var(--inline-margin, 0);
    margin-inline: var(--inline-margin-inline, var(--inline-margin, 0));
    margin-block: var(--inline-margin-block, var(--inline-margin, 0));
    border-radius: var(--inline-border-radius, 0);
    width: var(--inline-width, auto);
    height: var(--inline-height, auto);
    background-color: var(--inline-bg, transparent);
    color: var(--inline-fg, inherit);
    display: flex;
    flex-direction: row;
    /* Wraps by default, like Bar: a row of tags or choices that can't wrap
       just pushes past its container the moment the container is narrow.
       Pass wrap="nowrap" (or --inline-wrap) for a row that must stay on one
       line -- and then give its children room to shrink. */
    flex-wrap: var(--inline-wrap, wrap);
    gap: var(--inline-gap, var(--gap));
    justify-content: var(--inline-justify, flex-start);
    align-items: var(--inline-align, center);
    box-sizing: border-box;
    max-width: 100%;
    min-width: 0;
  }

  .inline.fill {
    width: 100%;
  }

  .inline.stretch {
    align-self: stretch;
  }

  .inline.split {
    justify-content: var(--inline-split-justify, space-between);
  }
  /* `collapse`: a column in the small tier. Children stretch to the full
     width -- Button holds itself to its label's width through
     --button-width, so that is reset too: a stacked action on a phone is a
     full-width one. A Button given a width of its own keeps it (the prop
     sets the variable on the button, which outranks this). */
  @include when-small {
    .inline.collapse {
      flex-direction: column;
      align-items: stretch;
      flex-wrap: nowrap;
      --button-width: 100%;
      /* A full-width button reads as one when its label is centered. */
      --button-text-align: center;
    }
    .inline.collapse > :global(*) {
      min-width: 0;
    }
  }
</style>
