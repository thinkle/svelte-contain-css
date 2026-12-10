<script lang="ts">
  import { injectVars } from "$lib/util";

  export let active = false;
  export let primary = false;
  export let warning = false;
  export let bg: string | null = null;
  export let fg: string | null = null;
  export let padding: string | null = null;
  export let width: string | null = null;
  export let height: string | null = null;
  export let onclose: (() => void) | null = null;
  export let closeLabel = "Close tab";

  let style: string;
  $: style = injectVars(
    { ...$$restProps, bg, fg, padding, width, height },
    "tab",
    ["bg", "fg", "padding", "width", "height"],
  );

  function handleKeydown(event: KeyboardEvent) {
    if (onclose && event.key === "Delete" && !event.defaultPrevented) {
      event.preventDefault();
      onclose();
    }
  }

  function handleAuxClick(event: MouseEvent) {
    if (onclose && event.button === 1 && !event.defaultPrevented) {
      event.preventDefault();
      onclose();
    }
  }

  function handleMouseDown(event: MouseEvent) {
    if (onclose && event.button === 1) event.preventDefault();
  }
</script>

<div class="tab" class:active class:closable={onclose} {style}>
  <button
    type="button"
    aria-pressed={active}
    {...$$restProps}
    class="tab-button {$$restProps.class ?? ''}"
    class:has-icon={$$slots.icon}
    on:click
    on:keydown
    on:keydown={handleKeydown}
    on:auxclick
    on:auxclick={handleAuxClick}
    on:mousedown
    on:mousedown={handleMouseDown}
    on:keyup
    on:focus
    on:blur
  >
    <slot /><slot name="icon" />
  </button>
  {#if onclose}
    <button type="button" class="tab-close-button" aria-label={closeLabel} on:click={onclose}>
      <span class="x" aria-hidden="true">&times;</span>
    </button>
  {/if}
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .tab {
    display: contents;
    --_tab-ground-bg: var(--_tab-host-bg, var(--current-bg, var(--_background-color, var(--bg, Canvas))));
    --_tab-ground-fg: var(--_tab-host-fg, var(--current-fg, var(--_color, var(--fg, CanvasText))));
    --_tab-recessed-bg: color-mix(
      in oklab,
      var(--_tab-strip-bg, var(--_tab-ground-bg)),
      var(--_tab-strip-fg, var(--_tab-ground-fg)) var(--tab-recess-amount, 6%)
    );
    --_tab-shape-border: 1px solid transparent;
    --_tab-selected-border: 1px solid color-mix(in oklab, var(--_tab-ground-fg) 25%, transparent);
    --_tab-selected-border-bottom: 1px solid transparent;
  }
  .tab > button {
    @include box-props(tab, button, control);
    @include typography-props(tab, button, ui);
    @include box-shadow(tab, button, control);
    @include clickable(tab, button, control);
    @include focusable-inset();
    --_background-color: var(--tab-bg, var(--_tab-recessed-bg));
    color: var(--tab-fg, var(--_tab-strip-fg, var(--_tab-ground-fg)));
    background-color: var(--_background-color);
    border-top: var(--tab-border-top, var(--tab-border, var(--_tab-shape-border)));
    border-right: var(--tab-border-right, var(--tab-border, var(--_tab-shape-border)));
    border-bottom: var(--tab-border-bottom, var(--tab-border, var(--_tab-shape-border)));
    border-left: var(--tab-border-left, var(--tab-border, var(--_tab-shape-border)));
    border-radius: var(--tab-border-radius, var(--border-radius, 8px) var(--border-radius, 8px) 0 0);
    width: var(--tab-width, var(--button-width, auto));
    height: var(--tab-height, var(--button-height, auto));
    margin: 0;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .tab.active > button {
    @include typography-props(tab-active, tab, button, ui);
    --_background-color: var(--tab-active-bg, var(--tab-bg, var(--_tab-ground-bg)));
    color: var(--tab-active-fg, var(--tab-fg, var(--_tab-ground-fg)));
    border-top: var(--tab-active-border-top, var(--tab-border-top, var(--tab-active-border, var(--tab-border, var(--_tab-selected-border)))));
    border-right: var(--tab-active-border-right, var(--tab-border-right, var(--tab-active-border, var(--tab-border, var(--_tab-selected-border)))));
    border-bottom: var(--tab-active-border-bottom, var(--tab-border-bottom, var(--tab-active-border, var(--tab-border, var(--_tab-selected-border-bottom)))));
    border-left: var(--tab-active-border-left, var(--tab-border-left, var(--tab-active-border, var(--tab-border, var(--_tab-selected-border)))));
  }
  .tab > button.has-icon {
    display: inline-flex;
    align-items: center;
    gap: var(--tab-icon-gap, var(--button-icon-gap, var(--space, 2px)));
  }
  .tab.closable {
    display: flex;
    align-items: stretch;
    flex-shrink: 0;
  }
  .tab.closable > .tab-button {
    padding-inline-end: var(--tab-close-button-gap, 0.25em);
    border-inline-end-width: 0;
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  .tab.closable > .tab-close-button {
    position: relative;
    width: auto;
    min-inline-size: 24px;
    padding-inline: var(--tab-close-button-gap, 0.25em);
    border-inline-start-width: 0;
    border-start-start-radius: 0;
    border-end-start-radius: 0;
    @include clickable-cursor(tab-close-button, button);
  }
  .tab.closable:hover > button:not(:disabled) {
    @include clickable-hover-affordance(tab, button, control);
  }
  .tab.closable:active > button:not(:disabled) {
    @include clickable-active-affordance(tab, button, control);
  }
  .tab-close-button .x {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--tab-close-button-size, 1.25em);
    block-size: var(--tab-close-button-size, 1.25em);
    line-height: 1;
  }
  .tab-close-button::before {
    content: "";
    position: absolute;
    inset: 0;
    margin: auto;
    inline-size: var(--tab-close-button-size, 1.25em);
    block-size: var(--tab-close-button-size, 1.25em);
    border-radius: var(--tab-close-button-border-radius, 50%);
    background-color: transparent;
    transition: background-color var(--tab-close-button-transition, var(--transition, 150ms));
  }
  .tab-close-button:hover::before,
  .tab-close-button:focus-visible::before {
    background-color: var(--tab-close-button-hover-bg, color-mix(in oklab, transparent, currentColor 18%));
  }
  .tab-close-button:active::before {
    background-color: var(--tab-close-button-active-bg, color-mix(in oklab, transparent, currentColor 30%));
  }
</style>
