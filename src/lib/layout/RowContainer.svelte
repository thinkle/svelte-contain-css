<script lang="ts">
  import { injectVars } from "$lib/util";

  export let size = "medium" as "small" | "medium" | "large";
  export let customHeight: string | null = null;
  export let margin: string | null = null;
  export let style = "";
  let className = "";
  export { className as class };

  $: inlineStyle = injectVars($$props, "row-container", ["customHeight", "margin"]) + style;
  $: attributes = Object.fromEntries(
    Object.entries($$restProps).filter(([name]) => !name.startsWith("--"))
  );
</script>

<section
  {...attributes}
  class={["row-container", className].filter(Boolean).join(" ")}
  class:small={size === "small"}
  class:medium={size === "medium"}
  class:large={size === "large"}
  style={inlineStyle}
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
  }
</style>
