<script lang="ts">
  import { elementProps } from "$lib/util";
  export let interactive = false; // Prop to make the tile clickable or not
  export let selectable = false;
  export let checked = false;
  export let width: string | null = null;
  export let height: string | null = null;
  export let padding: string | null = null;
  export let bg: string | null = null;
  export let fg: string | null = null;
  let className = "";
  export { className as class };

  $: attributes = elementProps(
    { ...$$restProps, width, height, padding, bg, fg },
    "tile",
    ["width", "height", "padding", "bg", "fg"],
  );
</script>

{#if selectable}
  <label {...attributes} class={["tile", className].filter(Boolean).join(" ")}>
    <div class="checkbox">
      <input type="checkbox" bind:checked on:input on:change on:click />
    </div>
    <span class="tile-body"><slot /></span>
  </label>
{:else if interactive}
  <button {...attributes} class={["tile", className].filter(Boolean).join(" ")} type="button" on:click on:blur on:focus on:dblclick>
    <span class="tile-body"><slot /></span>
  </button>
{:else}
  <div {...attributes} class={["tile", className].filter(Boolean).join(" ")}>
    <span class="tile-body"><slot /></span>
  </div>
{/if}

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .tile {
    border: var(
      --tile-border,
      var(--border-width) var(--border-style) var(--border-color)
    );
    @include box-props-square-border(tile, container);
    @include color-props(tile);
    @include typography-container-props(tile);
    @include box-shadow(tile, container);
    container-type: inline-size;
    width: var(--_tile-width);
    max-width: min(100%, var(--_tile-width));

    display: inline-flex;
    flex-direction: column;
    justify-content: var-with-fallbacks(--justify, tile, flex-start);
    align-items: var-with-fallbacks(--align, tile, center);
    // Add other specific styles for the tile
  }

  .tile-body {
    display: contents;
    @include fluid-font-size(
      tile, 1em, text, 1.25,
      calc(var(--space-lg, 8px) * 24 - 2 * var(--tile-padding, var(--padding, 8px)) - 2 * var(--border-width, 1px))
    );
  }

  button.tile,
  label.tile {
    @include clickable(tile);
  }
  button.tile {
    @include focusable();
  }
  label.tile {
    @include color-props(tile-selected);
    @include typography-props(tile-selected);
  }
  label.tile:has(input:focus-visible) {
    @include focus-ring();
  }
  .tile {
    --_tile-width: var(--tile-width, calc(var(--space-lg, 8px) * 24));
    --_tile-min-height: var(
      --tile-height,
      calc(var(--_tile-width) / (var(--tile-aspect-ratio, 3 / 4)))
    );
    height: var(--tile-height, auto);
    min-height: var(--_tile-min-height);
  }

  @include when-small {
    .tile {
      --_tile-width: var(--tile-width-small, var(--tile-width, calc(var(--space-lg, 8px) * 20)));
      height: var(--tile-height-small, var(--tile-height, auto));
      min-height: var(--tile-height-small, var(--_tile-min-height));
    }
  }

  /* Checkbox code */
  .tile {
    position: relative;
  }
  .checkbox {
    position: absolute;
    right: var-with-fallbacks(--padding, tile, container, 4px);
    top: var-with-fallbacks(--padding, tile, container, 4px);
    display: inline-flex;
    align-items: center;
    width: var-with-fallbacks(
      --size,
      tile-checkbox,
      checkbox,
      toggle,
      font,
      1em
    );
    height: var-with-fallbacks(
      --size,
      tile-checkbox,
      checkbox,
      toggle,
      font,
      1em
    );
    @include color-props(tile-checkbox, checkbox, toggle, secondary);
  }
  .checkbox input {
    @include visually-hidden();
  }

  label:has(input:focus-visible) {
    @include focus-ring();
  }

  .checkbox:has(input:checked) {
    @include color-props(
      tile-checkbox-checked,
      checkbox-checked,
      toggle-on,
      primary,
      checkbox
    );
  }
  .checkbox:has(input:checked)::after {
    content: var(--tile-checkbox-check, var(--checkbox-check, "✓"));
    font-size: var-with-fallbacks(--size, checkbox, toggle, font, 1em);

    animation: checkbox-check var(--checkbox-transition) ease-in-out;
  }

  @keyframes checkbox-check {
    0% {
      width: 0;
      overflow: hidden;
    }
    100% {
      width: var-with-fallbacks(--size, checkbox, toggle, font, 1em);
    }
  }
</style>
