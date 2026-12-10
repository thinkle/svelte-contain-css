<script lang="ts">
  import { createEventDispatcher, onMount } from "svelte";
  import { injectVars } from "$lib/util";

  import TabItem from "$lib/controls/TabItem.svelte";

  type Item = { label: string; value: string };
  export let sticky = false;
  export let wrap = false;
  export let active: string | Item | null = null;
  export let items: (string | Item)[] = [];
  export let onchange: ((value: string) => void) | undefined = undefined;

  let bar: HTMLDivElement;
  let indicator: HTMLSpanElement;
  let live = false;
  let activeValue: string | null;
  $: activeValue = active && typeof active === "object" ? active.value : active;
  let style: string;
  $: style = injectVars($$props, "tab-bar", ["bg", "fg", "padding", "gap"]);

  const dispatch = createEventDispatcher<{ change: { value: string } }>();
  function setValue(value: string) {
    active = value;
    dispatch("change", { value });
    onchange?.(value);
  }

  onMount(() => {
    let previousTab: HTMLElement | null = null;
    let previousY = 0;
    let previousPosition = "";
    let queued = false;
    let disposed = false;

    function placeIndicator() {
      queued = false;
      if (disposed) return;
      const tab = Array.from(bar.querySelectorAll<HTMLElement>(".tab.active"))
        .find((candidate) => candidate.closest(".tabs") === bar.parentElement);
      const buttons = tab?.querySelectorAll<HTMLButtonElement>(":scope > button");
      const height = indicator.offsetHeight;
      live = Boolean(height && buttons?.length);
      if (!height || !tab || !buttons?.length) {
        indicator.hidden = true;
        previousTab = null;
        return;
      }

      const rects = Array.from(buttons, (button) => button.getBoundingClientRect());
      const left = Math.min(...rects.map((rect) => rect.left));
      const right = Math.max(...rects.map((rect) => rect.right));
      const bottom = Math.max(...rects.map((rect) => rect.bottom));
      const parent = bar.getBoundingClientRect();
      const x = left - parent.left - bar.clientLeft + bar.scrollLeft;
      const y = bottom - parent.top - bar.clientTop + bar.scrollTop - height;
      const width = right - left;
      const tabStyle = getComputedStyle(buttons[0]);
      const color = tabStyle.getPropertyValue("--tab-indicator-color").trim() || tabStyle.color;
      const tint = tabStyle.getPropertyValue("--tab-indicator-tint-amount").trim();
      const position = `${x}|${y}|${width}|${color}|${tint}`;
      if (tab === previousTab && position === previousPosition) return;

      const withoutMotion = !previousTab || tab === previousTab;
      const changedRow = !withoutMotion && Math.abs(previousY - y) > 1;
      indicator.classList.toggle("quiet", withoutMotion);
      indicator.classList.toggle("jump", changedRow);
      indicator.style.transform = `translate(${x}px, ${y}px)`;
      indicator.style.width = `${width}px`;
      indicator.style.backgroundColor = tint
        ? `color-mix(in srgb, currentColor, ${color} ${tint})`
        : color;
      indicator.hidden = false;
      if (withoutMotion || changedRow) {
        // Commit the placement before restoring normal transitions.
        void indicator.offsetWidth;
        indicator.classList.remove("quiet", "jump");
      }

      previousTab = tab;
      previousY = y;
      previousPosition = position;
    }

    function queuePlacement() {
      if (queued || disposed) return;
      queued = true;
      queueMicrotask(placeIndicator);
    }

    const resizeObserver = new ResizeObserver(queuePlacement);
    const observed = new Set<Element>();
    function observeTabSizes() {
      const current = new Set<Element>(bar.querySelectorAll(".tab > button"));
      for (const element of observed) {
        if (!current.has(element)) {
          resizeObserver.unobserve(element);
          observed.delete(element);
        }
      }
      for (const element of current) {
        if (!observed.has(element)) {
          resizeObserver.observe(element);
          observed.add(element);
        }
      }
    }

    const mutationObserver = new MutationObserver((records) => {
      if (records.every((record) => record.target === indicator)) return;
      observeTabSizes();
      queuePlacement();
    });
    mutationObserver.observe(bar, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "dir"],
    });
    const root = bar.parentElement;
    if (root) {
      mutationObserver.observe(root, {
        attributes: true,
        attributeFilter: ["class", "style", "dir"],
      });
    }
    resizeObserver.observe(bar);
    resizeObserver.observe(indicator);
    observeTabSizes();
    placeIndicator();
    document.fonts?.ready.then(queuePlacement);
    document.fonts?.addEventListener("loadingdone", queuePlacement);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      document.fonts?.removeEventListener("loadingdone", queuePlacement);
    };
  });
</script>

<div
  {...$$restProps}
  class="tabs {$$restProps.class ?? ''}"
  class:sticky
  class:wrap-tabs={wrap}
  class:has-actions={$$slots.actions}
  class:tab-indicator-live={live}
  style="{style}{$$restProps.style ?? ''}"
>
  <div class="bar" bind:this={bar}>
    {#each items as item}
      {@const value = typeof item === "string" ? item : item.value}
      {@const label = typeof item === "string" ? item : item.label}
      <TabItem active={value === activeValue} on:click={() => setValue(value)}>
        {label}
      </TabItem>
    {/each}
    <slot />
    <span class="tab-indicator" bind:this={indicator} aria-hidden="true" hidden></span>
  </div>
  {#if $$slots.actions}
    <div class="tab-actions"><slot name="actions" /></div>
  {/if}
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .tabs {
    --_tab-host-bg: var(--current-bg, var(--_background-color, var(--bg, Canvas)));
    --_tab-host-fg: var(--current-fg, var(--_color, var(--fg, CanvasText)));
    --_tab-strip-bg: var(--tab-bar-bg, var(--bar-bg, var(--_tab-host-bg)));
    --_tab-strip-fg: var(--tab-bar-fg, var(--bar-fg, var(--_tab-host-fg)));
    --_tab-bar-underline: var(
      --tab-bar-border-bottom,
      var(--border-width, 1px) var(--border-style, solid) var(--border-color, currentColor)
    );
    min-inline-size: 0;
  }
  .bar {
    @include typography-props-bare(tab-bar, bar, ui);
    position: relative;
    display: flex;
    align-items: var(--tab-bar-align, flex-end);
    justify-content: var(--tab-bar-justify, start);
    flex-wrap: var(--tab-bar-wrap, nowrap);
    gap: var(--tab-bar-gap, var(--space-md, 4px));
    padding: var(--tab-bar-padding, 0);
    margin-block: var(--tab-bar-margin-block, 0 var(--bar-margin-bottom, 1em));
    min-inline-size: 0;
    background: var(--_tab-strip-bg);
    color: var(--_tab-strip-fg);
    border-top: var(--tab-bar-border-top, none);
    border-right: var(--tab-bar-border-right, none);
    border-bottom: var(--_tab-bar-underline);
    border-left: var(--tab-bar-border-left, none);
    overflow: var(--tab-bar-overflow, auto hidden);
    scrollbar-width: thin;
    --button-height: var(--tab-bar-height, 3em);
  }
  .tab-indicator {
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: var(--tab-indicator-height, 0);
    pointer-events: none;
    transition:
      transform var(--tab-indicator-transition, 350ms ease-out),
      width var(--tab-indicator-transition, 350ms ease-out),
      background-color var(--tab-indicator-transition, 350ms ease-out);
  }
  .tab-indicator[hidden] {
    /* Keep its height measurable when switching the preset on. */
    display: block;
    visibility: hidden;
  }
  .tab-indicator:global(.quiet) {
    transition: none;
  }
  .tab-indicator:global(.jump) {
    transition-property: background-color;
  }
  @media (prefers-reduced-motion: reduce) {
    .tab-indicator {
      transition: none;
    }
  }
  .wrap-tabs {
    --tab-bar-wrap: wrap;
  }
  .has-actions {
    display: flex;
    align-items: flex-end;
    gap: var(--tab-bar-gap, var(--space-md, 8px));
    border-bottom: var(--_tab-bar-underline);
    margin-block: var(--tab-bar-margin-block, 0 var(--bar-margin-bottom, 1em));
  }
  .has-actions > .bar {
    flex: 1 1 auto;
    margin-block: 0;
    border-bottom: none;
  }
  .tab-actions {
    flex: 0 1 auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: var(--tab-bar-actions-gap, var(--space-md, 8px));
    padding-block-end: var(--tab-bar-actions-padding, var(--space-sm, 4px));
  }
  @include responsive-content($max-width: 600px) {
    .has-actions {
      flex-direction: column-reverse;
      align-items: stretch;
    }
    .tab-actions {
      justify-content: flex-start;
    }
  }
  .sticky {
    position: sticky;
    top: calc(-1 * var-with-fallbacks(--padding, container, block, 8px));
    background-color: var(--_tab-strip-bg);
  }
</style>
