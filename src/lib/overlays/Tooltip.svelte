<script lang="ts">
  import { onDestroy, tick } from "svelte";

  export let tooltipText = "";
  export let vertical = "bottom";
  export let horizontal = "right";
  export let tooltipDisabled = false;
  export let tooltipId: string | undefined = undefined;

  let tooltipDiv: HTMLElement;
  let target: HTMLElement;
  let renderedVertical = vertical;
  let hasRendered = false;
  let hovered = false;
  let focused = false;
  let wantsShow = false;
  let repositionFrame = 0;

  function anchorRect(node: Node): DOMRect | undefined {
    if (node instanceof Element) {
      const rect = node.getBoundingClientRect();
      if (rect.width || rect.height) return rect;
    } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      const range = document.createRange();
      range.selectNode(node);
      const rect = range.getBoundingClientRect();
      if (rect.width || rect.height) return rect;
    }

    // Boxless elements, including Svelte's CSS variable wrappers, may still
    // contain a rendered element or text.
    for (const child of Array.from(node.childNodes)) {
      const rect = anchorRect(child);
      if (rect) return rect;
    }
  }

  function resolveAnchor() {
    const rect = anchorRect(target);
    if (rect) return rect;
    for (let parent = target.parentElement; parent; parent = parent.parentElement) {
      const bounds = parent.getBoundingClientRect();
      if (bounds.width || bounds.height) return bounds;
    }
  }

  function positionTooltip() {
    const anchor = resolveAnchor();
    if (!anchor) return false;

    const { width, height } = tooltipDiv.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(tooltipDiv).marginTop);
    const arrowWidth = parseFloat(getComputedStyle(tooltipDiv, "::after").borderLeftWidth);
    const center = anchor.left + anchor.width / 2;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    const leftEdge = center - width + 2 * arrowWidth;
    const rightEdge = center - 2 * arrowWidth;
    let left = horizontal === "left" ? leftEdge : rightEdge;
    if (horizontal === "left" && left < 8) left = rightEdge;
    if (horizontal !== "left" && left + width > viewportWidth - 8) left = leftEdge;
    left = Math.max(8, Math.min(left, viewportWidth - width - 8));

    const above = anchor.top - gap;
    const below = viewportHeight - anchor.bottom - gap;
    const preferTop = vertical === "top";
    const preferredSpace = preferTop ? above : below;
    const otherSpace = preferTop ? below : above;
    const useTop = preferredSpace < height && otherSpace > preferredSpace
      ? !preferTop
      : preferTop;
    renderedVertical = useTop ? "top" : "bottom";
    const top = useTop ? anchor.top - gap - height : anchor.bottom + gap;

    tooltipDiv.style.left = `${left}px`;
    tooltipDiv.style.top = `${Math.max(0, Math.min(top, viewportHeight - height)) - gap}px`;
    tooltipDiv.style.setProperty(
      "--_tooltip-arrow-left",
      `${Math.max(0, Math.min(center - left - arrowWidth, width - 2 * arrowWidth))}px`,
    );
    return true;
  }

  function scheduleReposition() {
    if (repositionFrame || !tooltipDiv?.matches(":popover-open")) return;
    repositionFrame = requestAnimationFrame(() => {
      repositionFrame = 0;
      if (tooltipDiv?.matches(":popover-open")) positionTooltip();
    });
  }

  function stopWatching() {
    window.removeEventListener("scroll", scheduleReposition, true);
    window.removeEventListener("resize", scheduleReposition);
    cancelAnimationFrame(repositionFrame);
    repositionFrame = 0;
  }

  function hidePopover() {
    wantsShow = false;
    if (!tooltipDiv) return;
    stopWatching();
    tooltipDiv.togglePopover(false);
  }

  async function showPopover() {
    if (tooltipDisabled) return;
    wantsShow = true;
    hasRendered = true;
    await tick();
    if (!wantsShow || tooltipDisabled || !tooltipDiv) return;

    // Open and measure the real overlay in the same turn, before it paints.
    tooltipDiv.togglePopover(true);
    if (!positionTooltip()) {
      hidePopover();
      return;
    }
    window.addEventListener("scroll", scheduleReposition, {capture: true, passive: true});
    window.addEventListener("resize", scheduleReposition, {passive: true});
  }

  function handleToggle() {
    if (tooltipDiv && !tooltipDiv.matches(":popover-open")) stopWatching();
  }

  function handleFocusOut(event: FocusEvent) {
    const wrapper = event.currentTarget as HTMLElement;
    if (event.relatedTarget instanceof Node && wrapper.contains(event.relatedTarget)) return;
    focused = false;
    if (!hovered) hidePopover();
  }

  $: if (tooltipDisabled) hidePopover();
  $: if (hasRendered && tooltipDiv) {
    // These props can change while the tooltip is visible.
    tooltipText;
    vertical;
    horizontal;
    scheduleReposition();
  }

  onDestroy(() => {
    wantsShow = false;
    if (typeof window !== "undefined") stopWatching();
  });
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<span
  class="tooltip-wrapper"
  on:mouseenter={() => { hovered = true; showPopover(); }}
  on:mouseleave={() => { hovered = false; if (!focused) hidePopover(); }}
  on:focusin={() => { focused = true; showPopover(); }}
  on:focusout={handleFocusOut}
>
  <span class="tooltip-target" bind:this={target}><slot /></span>
  <span
    id={tooltipId}
    role="tooltip"
    popover="auto"
    class="tooltip"
    class:bottom={renderedVertical === "bottom"}
    class:top={renderedVertical === "top"}
    bind:this={tooltipDiv}
    on:toggle={handleToggle}
  >
    {#if hasRendered}
      <slot name="tooltip">{tooltipText}</slot>
    {/if}
  </span>
</span>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .tooltip {
    position: fixed;
    overflow: visible;
    @include color-props(tooltip, secondary);
    @include box-props-square-border(tooltip);
    @include box-shadow(tooltip, container);
    @include typography-container-props(tooltip, ui);
    @include overlay-text-reset(tooltip, ui);
    inset: auto;
    margin: var(--tooltipGap, 8px) 0 0;
    width: max-content;
    max-width: min(var(--tooltip-max-width, 100vw), calc(100vw - 16px));
    overflow-wrap: break-word;
  }

  // Bare text needs an inline hit target. Element children keep their layout.
  .tooltip-wrapper,
  .tooltip-wrapper > :global(.tooltip-target:has(> *)) {
    display: contents;

  }

  .bottom::after {
    content: " ";
    position: absolute;
    top: calc(-1 * var(--tooltip-arrow-size, 8px));
    left: var(--_tooltip-arrow-left, 8px);
    width: 0;
    height: 0;
    border-left: var(--tooltip-arrow-size, 8px) solid transparent;
    border-right: var(--tooltip-arrow-size, 8px) solid transparent;
    border-bottom: var(--tooltip-arrow-size, 8px) solid
      var(--tooltip-arrow-color, var(--tooltip-bg, var(--secondary-bg, white)));
  }
  .top::after {
    content: " ";
    position: absolute;
    bottom: calc(-1 * var(--tooltip-arrow-size, 8px));
    left: var(--_tooltip-arrow-left, 8px);
    width: 0;
    height: 0;
    border-left: var(--tooltip-arrow-size, 8px) solid transparent;
    border-right: var(--tooltip-arrow-size, 8px) solid transparent;
    border-top: var(--tooltip-arrow-size, 8px) solid
      var(--tooltip-arrow-color, var(--tooltip-bg, var(--secondary-bg, white)));
  }
</style>
