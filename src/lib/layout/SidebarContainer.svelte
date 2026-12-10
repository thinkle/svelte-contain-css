<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { COLOR_VARS, PADDING_VARS, RADIUS_VARS, type StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";

  const styleProps = [...COLOR_VARS, ...PADDING_VARS, ...RADIUS_VARS, "width", "height", "gap"] as const;
  type $$Props = HTMLAttributes<HTMLDivElement> & StyleProps<typeof styleProps> & {
    right?: boolean;
  };

  export let right = false;
  let className: string | null = null;
  export { className as class };

  $: attrs = elementProps($$restProps, "sidebar-container", styleProps);
</script>

<div
  class={["sidebar-container", className].filter(Boolean).join(" ")}
  class:right
  {...attrs}
>
  <slot />
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .sidebar-container {
    @include color-props(sidebar-container, surface, container);
    @include box-props(sidebar-container);
    container-type: inline-size;
    display: flex;
    gap: var(--sidebar-container-gap, 0);
    position: relative;
    width: var(--sidebar-container-width, 100%);
    height: var(--sidebar-container-height, 100%);
    min-height: var(--sidebar-container-min-height, 0);
    // Let the sheet open over its sibling without introducing a scroll container.
    overflow-x: clip;
  }

  .sidebar-container.right {
    flex-direction: row-reverse;
  }

  .sidebar-container > :global(:not(aside, svelte-css-wrapper)),
  .sidebar-container > :global(svelte-css-wrapper > :not(aside)) {
    flex: 1 1 auto;
    min-width: 0;
    overflow: auto;
  }
</style>
