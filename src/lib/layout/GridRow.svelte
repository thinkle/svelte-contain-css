<script lang="ts">
  import { injectVars } from "$lib/util";

  export let center = false;
  export let justify: string | null = null;
  export let style = "";
  let className = "";
  export { className as class };

  $: inlineStyle = injectVars({ ...$$props, justify: justify ?? (center ? "center" : null) }, "grid-row", ["justify"]) + style;
  $: attributes = Object.fromEntries(
    Object.entries($$restProps).filter(([name]) => !name.startsWith("--"))
  );
</script>

<div
  {...attributes}
  class={["grid-full-row grid-row", className].filter(Boolean).join(" ")}
  style={inlineStyle}
>
  <slot />
</div>

<style lang="scss">
  .grid-row {
    /* Spanning, stretching and the margin reset all live on `.grid-full-row`,
       in GridLayout. What this adds is releasing the measure for the content:
       without it a heading in here is clamped to `--line-width` and centered by
       its own auto margins, so the band spans and the words inside it do not. */
    --line-width: none;
  }
</style>
