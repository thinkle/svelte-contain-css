<script lang="ts">
  import { injectVars } from "$lib/util";

  export let fill = false;
  export let stretch = false;
  export let split = false;
  export let center = false;
  export let bg: string | null = null;
  export let fg: string | null = null;
  export let width: string | null = null;
  export let height: string | null = null;
  export let padding: string | null = null;
  export let margin: string | null = null;
  export let borderRadius: string | null = null;
  export let gap: string | null = null;
  export let justify: string | null = null;
  export let align: string | null = null;
  export let style = "";
  let className = "";
  export { className as class };

  $: inlineStyle = injectVars({ ...$$props, align: align ?? (center ? "center" : null) }, "stack", ["bg", "fg", "width", "height", "padding", "margin", "borderRadius", "gap", "justify", "align"]) + style;
  $: attributes = Object.fromEntries(
    Object.entries($$restProps).filter(([name]) => !name.startsWith("--"))
  );
</script>

<div
  {...attributes}
  class={["stack", className].filter(Boolean).join(" ")}
  class:fill
  class:stretch
  class:split
  style={inlineStyle}
>
  <slot />
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .stack {
    padding: var(--stack-padding, 0);
    margin: var(--stack-margin, 0);
    border-radius: var(--stack-border-radius, 0);
    width: var(--stack-width, auto);
    height: var(--stack-height, auto);
    background-color: var(--stack-bg, transparent);
    color: var(--stack-fg, inherit);
    display: flex;
    flex-direction: column;
    gap: var(--stack-gap, var(--gap));
    justify-content: var(--stack-justify, flex-start);
    align-items: var(--stack-align, stretch);
    box-sizing: border-box;
    min-height: 0;
    min-width: 0;
  }

  .stack > :global(*) {
    /* Spacing done by gap/flex, so we don't
    want margins on direct children */
    margin-block-start: 0 !important;
    margin-block-end: 0 !important;
  }

  .stack.fill {
    height: 100%;
  }

  .stack.stretch {
    align-self: stretch;
  }

  .stack.split {
    justify-content: var(--stack-split-justify, space-between);
  }
</style>
