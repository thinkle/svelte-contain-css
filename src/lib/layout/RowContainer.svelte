<script lang="ts">
  import { elementProps } from "$lib/util";

  export let size = "medium" as "small" | "medium" | "large";
  export let customHeight: string | null = null;
  export let margin: string | null = null;
  export let marginBlock: string | null = null;
  export let marginInline: string | null = null;
  let className = "";
  export { className as class };

  $: attributes = elementProps(
    { ...$$restProps, margin, marginInline, marginBlock },
    "row-container",
    ["margin", "marginInline", "marginBlock"],
  );
</script>

<section
  {...attributes}
  class={["row-container", className].filter(Boolean).join(" ")}
  class:small={size === "small"}
  class:medium={size === "medium"}
  class:large={size === "large"}
  style:--custom-height={customHeight}>
  <slot />
</section>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .small {
    --h: 120px;
  }
  .medium {
    --h: 240px;
  }
  .large {
    --h: 360px;
  }

  .row-container {
    display: flex;
    flex-direction: row;
    height: var(--custom-height, var(--h, 200px));
    gap: var_with_fallbacks(--gap, column, container, 8px);
    container-type: size;
    overflow: auto;
    align-items: flex-start;
    --form-label-width: auto;
    margin: var(--row-container-margin, 0);
    margin-inline: var(--row-container-margin-inline, var(--row-container-margin, 0));
    margin-block: var(--row-container-margin-block, var(--row-container-margin, 0));
  }
</style>
