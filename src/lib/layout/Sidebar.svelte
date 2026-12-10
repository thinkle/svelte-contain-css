<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { COLOR_VARS, TYPOGRAPHY_VARS, type StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";

  const styleProps = [...COLOR_VARS, ...TYPOGRAPHY_VARS, "width"] as const;

  type $$Props = HTMLAttributes<HTMLElement> & StyleProps<typeof styleProps> & {
    left?: boolean;
    right?: boolean;
    overlay?: boolean;
    sticky?: boolean;
    sheetButton?: "tab" | "button";
    open?: boolean;
    expandLabel?: string;
    collapseLabel?: string;
  };

  export let right = false;
  export let left = true;
  export let overlay = false;
  export let sticky = false;
  export let sheetButton: "tab" | "button" = "tab";
  /** The rail starts open and the sheet starts closed until a caller or toggle sets this value. */
  export let open: boolean | undefined = undefined;
  export let expandLabel = "Expand sidebar";
  export let collapseLabel = "Collapse sidebar";

  let className: string | null = null;
  export { className as class };

  $: attrs = elementProps($$restProps, "sidebar", styleProps);
  $: expandedBar = open ?? true;
  $: expandedHamburger = open ?? false;
</script>

<aside
  class={["sidebar", className].filter(Boolean).join(" ")}
  class:right
  class:left={left && !right}
  class:overlay
  class:sticky
  class:button-sheet-toggle={sheetButton === "button"}
  class:expandedHamburger
  class:expandedBar
  {...attrs}
>
  <button
    type="button"
    class:expander={!expandedHamburger}
    class:close={expandedHamburger}
    aria-label={expandedHamburger ? collapseLabel : expandLabel}
    aria-expanded={expandedHamburger}
    on:click={() => (open = !expandedHamburger)}
  ></button>
  <div class="content">
    <slot />
  </div>
  <div class="edge-bar">
    <button
      type="button"
      class:expander={!expandedBar}
      class:close={expandedBar}
      aria-label={expandedBar ? collapseLabel : expandLabel}
      aria-expanded={expandedBar}
      on:click={() => (open = !expandedBar)}
    ></button>
  </div>
</aside>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";
  @import "$lib/sass/_sidebar-breakpoints.scss";
  aside {
    --_sidebar-sheet-edge-override: initial;
    @include color-props(sidebar, surface-sunken, container);
    @include typography-props-bare(sidebar, ui);
    height: 100%;
    width: calc(var(--sidebar-width, 256px) + var(--grab-bar-width, 8px));
    box-sizing: border-box;
    overflow: hidden;
  }
  aside .content {
    @include color-props(sidebar, surface-sunken, container);
    width: var(--sidebar-width, 256px);
    height: 100%;
    overflow-x: hidden;
    box-sizing: border-box;
    @include custom-scrollbar(sidebar, surface, container);
  }
  .right {
    border-left: var-with-fallbacks(--border, sidebar, none);
  }
  .left {
    border-right: var-with-fallbacks(--border, sidebar, none);
  }

  aside > button,
  .edge-bar {
    display: none;
  }

  /* The sheet overlays the content. It uses the same state as the wide rail. */
  @mixin sheet-affordance {
    --_sidebar-expander-width: max(
      var(--sidebar-icon-width, 0.65rem),
      var(--icon-size, 32px),
      var(--_touch-target, 0px)
    );
    --_sidebar-expander-height: max(
      var(--sidebar-icon-height, 1rem),
      var(--icon-size, 32px),
      var(--_touch-target, 0px)
    );
    --_sidebar-sheet-width: min(
      var(--sidebar-width, 256px),
      calc(100cqw - var(--_sidebar-expander-width))
    );
    --_sidebar-close-offset: min(
      var(--_sidebar-sheet-width),
      calc(100vw - var(--_sidebar-expander-width))
    );

    --_sidebar-sheet-button-radius: #{var-with-fallbacks(
        --radius,
        circle-button,
        mini-button,
        button,
        50%
      )};
    --_sidebar-sheet-expand-edge-radius: var(
      --sidebar-sheet-expand-edge-radius,
      var(
        --_sidebar-sheet-edge-override,
        var(--sidebar-sheet-edge-radius, 0)
      )
    );
    --_sidebar-sheet-collapse-edge-radius: var(
      --sidebar-sheet-collapse-edge-radius,
      var(
        --_sidebar-sheet-edge-override,
        var(--sidebar-sheet-edge-radius, 0)
      )
    );

    position: relative;
    overflow: visible;
    background: transparent;
    pointer-events: none;
    width: calc(var(--gap, 8px) + var(--_sidebar-expander-width));
    flex: 0 0 auto;

    height: auto;
    align-self: stretch;

    .edge-bar {
      display: none;
    }

    &.right,
    &.left {
      border-left: none;
      border-right: none;
    }

    & > .content {
      position: absolute;
      top: 0;
      left: 0;
      width: var(--_sidebar-sheet-width);
      z-index: var(--sidebar-overlay-z-index, 3);
      transform: translateX(-100%);
      opacity: 0;
      visibility: hidden;
      background: transparent;
      pointer-events: none;
      transition:
        transform var(--sidebar-transition, 200ms),
        opacity var(--sidebar-transition, 200ms),
        visibility var(--sidebar-transition, 200ms);
      padding: var(--padding, 8px);
      padding-inline-end: var(--sidebar-sheet-content-inset, var(--padding, 8px));
    }
    &.left > .content {
      border-right: var(--border-width) var(--border-style) var(--border-color);
    }
    &.right > .content {
      left: auto;
      right: 0;
      transform: translateX(100%);
      border-left: var(--border-width) var(--border-style) var(--border-color);
      padding-inline-end: var(--padding, 8px);
      padding-inline-start: var(--sidebar-sheet-content-inset, var(--padding, 8px));
    }
    &.expandedHamburger > .content {
      transform: translateX(0);
      height: 100%;
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      box-shadow: var-with-fallbacks(
        --overlay-box-shadow,
        sidebar,
        0 0 var(--space, 8px) rgba(127, 127, 127, 0.4)
      );
      @include color-props(sidebar, surface-sunken, container);
    }

    & > button {
      transform: translateX(0);
      z-index: calc(var(--sidebar-overlay-z-index, 3) + 1);
      position: absolute;
      opacity: 1;
      pointer-events: auto;
      display: block;
      top: var(--sidebar-sheet-button-top, var(--padding, 8px));
      left: 0;

      border-radius: var(--_sidebar-sheet-button-radius);
      border-top-left-radius: var(--_sidebar-sheet-expand-edge-radius);
      border-bottom-left-radius: var(--_sidebar-sheet-expand-edge-radius);
      border: var(--circle-button-border, var(--mini-button-border));
      width: var(--_sidebar-expander-width);
      height: var(--_sidebar-expander-height);
      @include color-props(circle-button, mini-button, button, control);
      @include clickable(circle-button, mini-button, button, control);
      transition: left var(--sidebar-transition, 200ms), right var(--sidebar-transition, 200ms);
      @include focusable();
    }
    & > button::after {
      color: var(--circle-button-fg, var(--mini-button-fg, currentColor));
      filter: var(--sidebar-mobile-icon-filter, none);
    }
    & > button.close {
      left: var(--_sidebar-close-offset);
      border-radius: var(--_sidebar-sheet-button-radius);
      border-top-left-radius: var(--_sidebar-sheet-collapse-edge-radius);
      border-bottom-left-radius: var(--_sidebar-sheet-collapse-edge-radius);
    }

    &.right > button {
      left: auto;
      right: 0;
      border-radius: var(--_sidebar-sheet-button-radius);
      border-top-right-radius: var(--_sidebar-sheet-expand-edge-radius);
      border-bottom-right-radius: var(--_sidebar-sheet-expand-edge-radius);
    }
    &.right > button.close {
      left: auto;
      right: var(--_sidebar-close-offset);
      border-radius: var(--_sidebar-sheet-button-radius);
      border-top-right-radius: var(--_sidebar-sheet-collapse-edge-radius);
      border-bottom-right-radius: var(--_sidebar-sheet-collapse-edge-radius);
    }

    /* A one-cell grid lets the panel and toggle stick independently. */
    &.sticky {
      --_sidebar-sheet-top: var(--sidebar-sheet-top, var(--padding, 8px));
      --_sidebar-aside-width: calc(var(--gap, 8px) + var(--_sidebar-expander-width));
      display: grid;
      grid-template-columns: 100%;
      align-content: stretch;
      contain: size;
    }
    &.sticky > .content,
    &.sticky > button.expander,
    &.sticky > button.close {
      grid-area: 1 / 1;
      position: sticky;
      align-self: start;
      justify-self: start;
      left: auto;
      right: auto;
    }
    &.sticky > .content {
      top: var(--_sidebar-sheet-top);
      margin-left: 0;
      height: auto;
      max-height: var(
        --sidebar-sheet-max-height,
        calc(100dvh - var(--sidebar-sheet-reserve, calc(2 * var(--_sidebar-sheet-top))))
      );
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }
    &.sticky.expandedHamburger > .content {
      height: auto;
    }
    &.sticky.right > .content {
      margin-left: calc(var(--_sidebar-aside-width) - var(--_sidebar-sheet-width));
    }
    &.sticky > button.expander,
    &.sticky > button.close {
      top: calc(var(--_sidebar-sheet-top) + var(--padding, 8px));
      margin-top: var(--padding, 8px);
      margin-left: 0;
      transition: margin-left var(--sidebar-transition);
    }
    &.sticky > button.close {
      margin-left: var(--_sidebar-close-offset);
    }
    &.sticky.right > button.expander {
      margin-left: var(--gap, 8px);
    }
    &.sticky.right > button.close {
      margin-left: calc(
        var(--_sidebar-aside-width) - var(--_sidebar-close-offset) -
          var(--_sidebar-expander-width)
      );
    }
  }

  @container (width > #{$sidebar-compact-max}) {
    aside:not(.overlay) {
      transition: width var(--sidebar-transition);
      position: relative;
      height: 100%;
      width: var(--grab-bar-width, 8px);
    }
    aside:not(.overlay).expandedBar {
      width: calc(var(--sidebar-width, 256px) + var(--grab-bar-width, 8px));
    }
    aside:not(.overlay) .content {
      transition:
        transform var(--sidebar-transition, 200ms),
        visibility var(--sidebar-transition, 200ms);
      transform: translateX(-110%);
      visibility: hidden;
    }
    aside:not(.overlay).right .content {
      transform: translateX(100%);
    }
    aside:not(.overlay).expandedBar .content {
      transform: translateX(0);
      visibility: visible;
      position: absolute;
      top: 0;
      left: 0;
      width: var(--sidebar-width, 256px);
    }
    aside:not(.overlay).expandedBar.right .content {
      left: auto;
      right: 0;
    }

    aside:not(.overlay) .edge-bar {
      @include color-props(grab-bar, sidebar, surface-sunken, container);
      box-shadow: var(--grab-bar-box-shadow, none);
      position: absolute;
      right: 0;
      top: 0;
      height: 100%;
      width: var(--grab-bar-width, 8px);
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .right:not(.overlay) .edge-bar {
      left: 0;
      right: auto;
    }
    .edge-bar button {
      display: block;
      background: transparent;
      color: var(--grab-bar-fg, var(--sidebar-fg, var(--fg, currentColor)));
      width: var(--grab-bar-width, 8px);
      box-sizing: border-box;
      padding: 0;
      border: none;
      @include focusable();
    }

    .edge-bar:hover {
      box-shadow: var(--grab-bar-hover-box-shadow, none);
      background: var(
        --grab-bar-hover-bg,
        color-mix(
          in oklab,
          var(--_background-color)
            var(--grab-bar-hover-base-color-percentage, 88%),
          var(--grab-bar-hover-color-mix, white)
        )
      );
    }
    aside .content,
    .edge-bar {
      transition:
        background-color var(--transition),
        box-shadow var(--transition);
    }
    .edge-bar:has(button:active) {
      box-shadow: var(--grab-bar-active-box-shadow, none);
      background: var(
        --grab-bar-active-bg,
        color-mix(
          in oklab,
          var(--_background-color)
            var(--grab-bar-active-base-color-percentage, 80%),
          var(--grab-bar-active-color-mix, black)
        )
      );
    }
    aside:has(.edge-bar:hover) .content {
      filter: var(--greyed-out-filter);
    }

    aside:not(.overlay) > button {
      display: none;
    }
  }
  aside.overlay {
    @include sheet-affordance;
  }
  @container (max-width: #{$sidebar-compact-max}) {
    aside {
      @include sheet-affordance;
    }
  }
  aside.button-sheet-toggle {
    --_sidebar-sheet-edge-override: var(--_sidebar-sheet-button-radius);
  }
  button::after {
    color: var(--sidebar-icon-fg, var(--fg, currentColor));
    background-position: center;
    background-repeat: no-repeat;
    background-size: contain;
    display: inline-grid;
    place-content: center;
    width: var(--sidebar-icon-width, 0.65rem);
    height: var(--sidebar-icon-height, 1rem);
    font-size: var(--sidebar-icon-font-size, 1.1rem);
    line-height: 1;
  }
  .edge-bar button.expander::after {
    content: var(--grab-bar-expand, var(--sidebar-expand, "›"));
    background-image: var(
      --grab-bar-expand-image,
      var(--sidebar-expand-image, none)
    );
  }
  .edge-bar button.close::after {
    content: var(--grab-bar-collapse, var(--sidebar-collapse, "‹"));
    background-image: var(
      --grab-bar-collapse-image,
      var(--sidebar-collapse-image, none)
    );
  }
  aside > button.expander::after {
    content: var(--sidebar-sheet-expand, var(--sidebar-expand, "☰"));
    background-image: var(
      --sidebar-sheet-expand-image,
      var(--sidebar-expand-image, none)
    );
  }
  aside > button.close::after {
    content: var(--sidebar-sheet-collapse, var(--sidebar-collapse, "✕"));
    background-image: var(
      --sidebar-sheet-collapse-image,
      var(--sidebar-collapse-image, none)
    );
  }
    .right button::after {
    transform: var(--mirror-sidebar-icons, scaleX(-1));
  }
    @media (pointer: coarse) {
    .sidebar {
      --_touch-target: var(--touch-target-size, 44px);
    }
  }
</style>
