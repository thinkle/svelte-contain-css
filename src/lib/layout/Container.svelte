<script lang="ts">
  import { injectVars } from "$lib/util";
  export let bg: string | null = null;
  export let fg: string | null = null;
  export let margin: string | null = null;
  export let maxWidth: string | null = null;
  export let padding: string | null = null;
  export let height: string | null = null;
  export let border: boolean = false;
  export let paddingTop: string | null = null;
  export let borderTop: string | null = null;

  const style = injectVars($$props, "container", [
    "bg",
    "fg",
    "margin",
    "maxWidth",
    "padding",
    "height",
    "paddingTop",
    "borderTop",
  ]);
</script>

<section class:border {style}>
  <slot />
</section>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";
  section {
    margin: auto;

    box-sizing: border-box;
    padding: var-with-fallbacks(--padding, container, 8px);
    @include color-props(container, block, surface);
    @include box-props(container, block);
    @include typography-container-props(container, block);
    /* Override typography max-width */
    max-width: var-with-fallbacks(--max-width, container, block, 900px);
    margin-top: var-with-fallbacks(--margin, container, block, var(--gap));
    margin-bottom: var-with-fallbacks(--margin, container, block, var(--gap));
    /* Why is this suddenly causing a scroll? */
    container-type: inline-size;
    overflow-x: hidden;
    height: var(--container-height, 100%);
    overflow-y: auto;
    @include custom-scrollbar(container);
  }
  .border {
    border: var-with-fallbacks(
      --border,
      container,
      var(--border-width) var(--border-style) var(--border-color)
    );
  }

  @include when-small {
    section {
      padding: var(--container-padding-small, var(--_padding, 8px));
    }
  }
</style>
