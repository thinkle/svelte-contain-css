<script lang="ts">
  import { injectVars } from "$lib/util";

  export let primary = false;
  export let warning = false;
  export let danger = false;
  export let success = false;
  export let info = false;
  export let type: "button" | "submit" | "reset" = "button";
  export let bg: string | null = null;
  export let fg: string | null = null;
  export let padding: string | null = null;
  export let width: string | null = null;
  export let height: string | null = null;
  export let size: string | null = null;
  export let radius: string | null = null;

  let style: string;
  $: style = injectVars(
    { ...$$restProps, bg, fg, padding, width, height, size, radius },
    "circle-button",
    ["bg", "fg", "padding", "width", "height", "size", "radius"],
  );
</script>

<button
  {type}
  {...$$restProps}
  class:primary
  class:warning
  class:danger
  class:success
  class:info
  style="{style}{$$restProps.style ?? ''}"
  on:click
  on:blur
  on:dblclick
  on:focus
  on:keydown
  on:keyup
>
  <slot />
</button>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  button {
    @include typography-props(circle-button, mini-button, button, ui);
    @include color-props(circle-button, mini-button, button, control, secondary);
    @include clickable(circle-button, mini-button, button, clickable);
    @include box-shadow(circle-button, mini-button, button, control);
    @include focusable();
    --_circle-size: var(--circle-button-size, var(--mini-button-size, var(--icon-size, 1em)));
    box-sizing: border-box;
    margin: var-with-fallbacks(--margin, circle-button, mini-button, button, control, var(--space));
    padding: var-with-fallbacks(--padding, circle-button, mini-button, 0);
    width: var-with-fallbacks(--width, circle-button, mini-button, var(--_circle-size));
    height: var-with-fallbacks(--height, circle-button, mini-button, var(--_circle-size));
    min-width: var-with-fallbacks(--width, circle-button, mini-button, var(--_circle-size));
    min-height: var-with-fallbacks(--height, circle-button, mini-button, var(--_circle-size));
    border-radius: var(--circle-button-radius, var(--mini-button-radius, 50%));
    border: var-with-fallbacks(--border, circle-button, mini-button, button, none);
    display: inline-grid;
    place-content: center;
    line-height: 1;
    flex-shrink: 0;
  }

  @each $role in primary, warning, danger, success, info {
    button:where(.#{$role}) {
      @include color-props(circle-button, mini-button, $role, button, control);
    }
  }
</style>
