<script lang="ts">
  import { elementProps } from "$lib/util";

  export let center = false;
  export let justify: string | null = null;
  let className = "";
  export { className as class };

  $: attributes = elementProps(
    { ...$$restProps, justify: justify ?? (center ? "center" : null) },
    "grid-row",
    ["justify"],
  );
</script>

<div
  {...attributes}
  class={["grid-full-row grid-row", className].filter(Boolean).join(" ")}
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
