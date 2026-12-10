<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import type { StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";

  const styleProps = ["bg", "fg", "border", "gap", "height", "width", "leftWidth", "rightWidth"] as const;
  type $$Props = HTMLAttributes<HTMLDivElement> & StyleProps<typeof styleProps> & {
    resizerLabel?: string;
    resizeBehavior?: "proportional" | "preserve-left";
  };

  export let leftWidth: string | null = null;
  export let rightWidth: string | null = null;
  export let resizerLabel = "Resize panes";
  export let resizeBehavior: "proportional" | "preserve-left" = "proportional";

  let className: string | null = null;
  export { className as class };

  const minimumSize = 32;
  let splitPaneContainer: HTMLDivElement;
  let resizerDiv: HTMLDivElement;
  let leftPane: HTMLDivElement;
  let drag: { pointerId: number; startX: number; leftWidth: number } | null = null;
  let split: { pixels: number; ratio: number } | null = null;

  $: resizeStyle = split ? getResizeStyle(split, resizeBehavior) : "";
  $: attrs = elementProps({ ...$$restProps, leftWidth, rightWidth }, "split-pane", styleProps, resizeStyle);

  function beginResize(event: PointerEvent) {
    if (event.button !== 0 || drag) return;
    resizerDiv.setPointerCapture(event.pointerId);
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      leftWidth: leftPane.getBoundingClientRect().width,
    };
  }

  function moveResize(event: PointerEvent) {
    if (drag?.pointerId === event.pointerId) {
      setSize(drag.leftWidth + event.clientX - drag.startX);
    }
  }

  function endResize(event: PointerEvent) {
    if (drag?.pointerId === event.pointerId) drag = null;
  }

  function setSize(leftWidth: number) {
    const css = getComputedStyle(splitPaneContainer);
    const padding = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
    const contentWidth = splitPaneContainer.clientWidth - padding;
    const columnGap = parseFloat(css.columnGap) || 0;
    const gap = css.columnGap.endsWith("%") ? (columnGap * contentWidth) / 100 : columnGap;
    const resizer = resizerDiv.getBoundingClientRect().width;
    const available = contentWidth - gap * 2 - resizer;
    if (available < minimumSize * 2) return;
    const pixels = Math.max(minimumSize, Math.min(leftWidth, available - minimumSize));
    split = { pixels, ratio: pixels / available };
  }

  function getResizeStyle(split: { pixels: number; ratio: number }, behavior: typeof resizeBehavior) {
    const resizer = "var(--_split-pane-resizer-width)";
    const gap = "var(--_split-pane-gap)";
    const minimum = `${minimumSize}px`;
    // Keep sizing in CSS so a host resize takes effect without a window event.
    if (behavior === "preserve-left") {
      const leftMax = `calc(100% - ${resizer} - 2 * ${gap} - ${minimum})`;
      return `grid-template-columns: minmax(${minimum}, min(${split.pixels}px, ${leftMax})) ${resizer} minmax(${minimum}, 1fr);`;
    }
    return `grid-template-columns: minmax(${minimum}, ${split.ratio}fr) ${resizer} minmax(${minimum}, ${1 - split.ratio}fr);`;
  }

  function resizeWithArrow(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const delta = event.key === "ArrowLeft" ? -10 : 10;
    setSize(leftPane.getBoundingClientRect().width + delta);
  }
</script>

<div
  class={["split-pane", className].filter(Boolean).join(" ")}
  {...attrs}
  bind:this={splitPaneContainer}
>
  <div class="left" bind:this={leftPane}>
    <slot name="left" />
  </div>
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <!-- svelte-ignore a11y-no-noninteractive-tabindex -->
  <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
  <div
    bind:this={resizerDiv}
    class="resizer"
    tabindex="0"
    role="separator"
    aria-orientation="vertical"
    aria-label={resizerLabel}
    on:pointerdown={beginResize}
    on:pointermove={moveResize}
    on:lostpointercapture={endResize}
    on:keydown={resizeWithArrow}
  ></div>
  <div class="right">
    <slot name="right" />
  </div>
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .split-pane {
    display: grid;
    --_split-pane-resizer-width: var(--split-pane-resizer-width, var(--resizer-grab-width, 12px));
    --_split-pane-gap: #{var-with-fallbacks(--gap, split-pane, 0.5rem)};
    grid-template-columns: var(
      --split-pane-columns,
      var(--split-pane-left-width, 1fr)
        var(--_split-pane-resizer-width)
        var(--split-pane-right-width, 1fr)
    );
    justify-content: stretch;
    height: var(--split-pane-height, auto);
    width: var(--split-pane-width, 100%);
    box-sizing: border-box;
    gap: var(--_split-pane-gap);
    @include color-props(split-pane, container);
    border: var-with-fallbacks(--border, split-pane, container, 1px solid #ccc);
  }
  .split-pane > div {
    padding: var-with-fallbacks(--padding, split-pane-content, split-pane, 8px);
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  /* Resizer */
  .split-pane > .resizer {
    padding: 0;
    touch-action: none;
    cursor: col-resize;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: stretch;
    @include focusable();
  }
  .split-pane > .resizer::before {
    content: " ";
    width: var(--resizer-width, var(--border-width, 1px));
    background-color: var-with-fallbacks(
      --resizer-color,
      split-pane,
      var(--fg)
    );
    height: 100%;
    display: block;
  }
  .split-pane > .resizer::after {
    content: "";
    display: block;
    position: absolute;
    top: 50%;
    height: var(--resizer-grab-height, 1em);
    width: var(--resizer-grab-width, 8px);
    color: var(--fg);
    transform: translateY(-50%);
    background: var(
      --resizer-background,
      repeating-linear-gradient(
        90deg,
        var(--resizer-color, var(--fg)) 0px,
        var(--resizer-color, var(--fg)) 1px,
        transparent 1px,
        transparent 3px
      )
    );
  }

  @include responsive-content($max-width: 600px) {
    .split-pane {
      display: flex;
      flex-direction: column;
      gap: var(--gap, 4px);
    }
    .split-pane > div:first-child {
      border-bottom: var(--resizer-border, var(--border, 1px solid #ccc));
    }
    .split-pane > .resizer {
      display: none;
    }
  }
</style>
