<script lang="ts">
  import { elementProps } from "$lib/util";

  export let size = "medium" as "small" | "medium" | "large";
  export let customWidth: string | null = null;
  export let margin: string | null = null;
  export let marginBlock: string | null = null;
  export let marginInline: string | null = null;
  let className = "";
  export { className as class };

  $: attributes = elementProps(
    { ...$$restProps, margin, marginInline, marginBlock },
    "column-container",
    ["margin", "marginInline", "marginBlock"],
  );
</script>

<section
  {...attributes}
  class={["column-container", className].filter(Boolean).join(" ")}
  class:small={size === "small"}
  class:medium={size === "medium"}
  class:large={size === "large"}
  style:--custom-width={customWidth}>
  <slot />
</section>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .small {
    --w: #{$xxsmall};
  }
  .medium {
    --w: #{$xsmall};
  }
  .large {
    --w: #{$small};
  }

  .column-container {
    display: flex;
    flex-direction: column;
    width: var(--custom-width, var(--w, 200px));
    gap: var_with_fallbacks(--gap, column, container, 8px);
    container-type: inline-size;
    overflow: auto;
    justify-content: start;
    align-items: var(--column-align, center);
    margin: var(--column-container-margin, 0);
    margin-inline: var(--column-container-margin-inline, var(--column-container-margin, 0));
    margin-block: var(--column-container-margin-block, var(--column-container-margin, 0));
  }
</style>
