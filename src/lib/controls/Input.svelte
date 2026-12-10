<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";
  import { COLOR_VARS, PADDING_VARS, RADIUS_VARS, TYPOGRAPHY_VARS, type StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";

  const styleVars = [...COLOR_VARS, ...PADDING_VARS, ...RADIUS_VARS, ...TYPOGRAPHY_VARS, "border"] as const;
  interface $$Props extends HTMLInputAttributes, StyleProps<typeof styleVars> {
    value: string;
    placeholder?: string;
  }

  export let value: string;
  export let placeholder: string = "";

  $: attrs = elementProps($$restProps, "input", styleVars);
</script>

<input
  {placeholder}
  bind:value
  on:input
  on:change
  on:blur
  on:focus
  {...attrs}
/>

<style lang="scss">
  @import "$lib/sass/_fields.scss";
  input {
    @include typography-props(input, ui);
    @include field-props(input, field, control, ui);
    width: var(--input-width);
  }
</style>
