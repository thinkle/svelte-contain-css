<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { PADDING_VARS, TYPOGRAPHY_VARS, type StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";
  import { getFormItemDefaults, type FormItemDefaults } from "./formItemContext";

  const styleVars = [...PADDING_VARS, ...TYPOGRAPHY_VARS] as const;
  interface $$Props extends HTMLAttributes<HTMLDivElement>, StyleProps<typeof styleVars>, FormItemDefaults {
    above?: boolean;
    below?: boolean;
  }

  export let fullWidth: FormItemDefaults["fullWidth"] = undefined;
  export let globalInputStyles: FormItemDefaults["globalInputStyles"] = undefined;
  export let multiline: FormItemDefaults["multiline"] = undefined;
  export let layout: FormItemDefaults["layout"] = undefined;
  export let collapseSide: FormItemDefaults["collapseSide"] = undefined;
  export let above = false;
  export let below = false;

  const defaults = getFormItemDefaults();
  let className: unknown;
  let attrs: Record<string, unknown>;

  $: effectiveFullWidth = fullWidth ?? $defaults.fullWidth ?? false;
  $: effectiveGlobalInputStyles = globalInputStyles ?? $defaults.globalInputStyles ?? true;
  $: effectiveMultiline = multiline ?? $defaults.multiline ?? false;
  $: effectiveCollapseSide = collapseSide ?? $defaults.collapseSide ?? true;
  $: effectiveLayout = above ? "above" : below ? "below" : layout ?? $defaults.layout ?? "side";
  $: ({ class: className, ...attrs } = elementProps($$restProps, "form-item", styleVars));
</script>

<div
  {...attrs}
  class={className ? `form-item ${className}` : "form-item"}
  class:fullWidth={effectiveFullWidth}
  class:globalInputStyles={effectiveGlobalInputStyles}
  class:multiline={effectiveMultiline}
  class:collapse-side={effectiveCollapseSide}
  class:layout-side={effectiveLayout === "side"}
  class:layout-above={effectiveLayout === "above"}
  class:layout-below={effectiveLayout === "below"}
>
  <label>
    <span class="label">
      <slot name="label" />
    </span>
    <span class="input">
      <slot />
    </span>
  </label>
  <div class="after"><slot name="after" /></div>
</div>

<style lang="scss">
  @import "$lib/sass/_fields.scss";

  .form-item {
    display: flex;
    align-items: var(--form-label-align, baseline);
    justify-content: var(--form-label-justify, flex-start);
    gap: var(--form-label-horizontal-gap, var(--padding));
    padding-top: var-with-fallbacks(--padding, form-item, 8px);
    padding-bottom: var-with-fallbacks(--padding, form-item, 8px);
    @include typography-props(form-item, ui);
    box-sizing: border-box;
  }

  /* For grid layouts, we just use grid-template-areas to adjust */
  .after {
    grid-area: after;
    align-self: center;
  }
  .input {
    grid-area: input;
  }
  .label {
    grid-area: label;
  }
  .form-item.layout-below {
    display: grid;
    grid-template-areas:
      "input after"
      "label .";
    /* Ensure the input column stretches while the after column sizes to content */
    align-items: flex-start;
    gap: var(--form-label-vertical-gap, var(--space));
    --form-label-width: auto;
    --form-label-text-align: left;
    --form-label-align: flex-start;
    --form-label-justify: flex-start;
    font-size: var(
      --form-item-below-font-size,
      var(--form-item-above-font-size, var(--font-size-small))
    );
  }
  .form-item.fullWidth.layout-below,
  .form-item.fullWidth.layout-above {
    grid-template-columns: 1fr auto;
  }

  .form-item.layout-below .label {
    padding-left: var(--form-item-label-below-padding-left, var(--padding));
  }

  .form-item.layout-above {
    display: grid;
    grid-template-areas:
      "label ."
      "input after";

    align-items: flex-start;
    gap: var(--form-label-vertical-gap, var(--space));
    --form-label-width: auto;
    --form-label-text-align: left;
    --form-label-align: flex-start;
    --form-label-justify: flex-start;
    font-size: var(--form-item-above-font-size, var(--font-size-small));
  }
  .form-item.multiline {
    align-items: flex-start;
  }
  label {
    display: contents;
  }
  /* Label and input widths are what they'd like, not what they insist on:
     a 12em label above its input in a 15em-wide collapsed item, or a fixed
     input width beside a label in a narrow column, gives way to the item. */
  .label {
    box-sizing: border-box;
    width: var(--form-label-width, 12em);
    max-width: 100%;
    text-align: var(--form-label-text-align, right);
  }
  .input {
    box-sizing: border-box;
    width: var(--form-input-fixed-width, var(--form-input-width));
    max-width: 100%;
    min-width: 0;
  }

  /* A native input's intrinsic width (~20 characters) is a default, not a
     requirement -- in a narrow item it fits the space it has. */
  .input :global(input),
  .input :global(select),
  .input :global(textarea) {
    max-width: 100%;
  }

  /* A textarea is meant to be wide: its item takes the row whether or not
     the form is fullWidth. --form-input-fixed-width still caps it. */
  .form-item.layout-above:has(.input > :global(textarea)),
  .form-item.layout-below:has(.input > :global(textarea)) {
    grid-template-columns: 1fr auto;
  }
  .form-item:has(.input > :global(textarea)) {
    align-items: flex-start;
  }
  .input:has(> :global(textarea)) {
    flex: 1 1 auto;
    width: var(--form-input-fixed-width, 100%);
  }
  .input > :global(textarea) {
    width: 100%;
  }

  /* In grid layouts, make the input area stretch fully */
  .form-item.fullWidth.layout-above .input,
  .form-item.fullWidth.layout-below .input {
    width: 100%;
    min-width: 0; /* allow grid child to shrink within its track */
  }

  /* Ensure native controls fill the input area in grid layouts */
  .form-item.fullWidth.layout-above .input :global(input),
  .form-item.fullWidth.layout-above .input :global(select),
  .form-item.fullWidth.layout-above .input :global(textarea),
  .form-item.fullWidth.layout-below .input :global(input),
  .form-item.fullWidth.layout-below .input :global(select),
  .form-item.fullWidth.layout-below .input :global(textarea) {
    width: 100%;
  }
  :global(.fullWidth) .input {
    box-sizing: border-box;
    width: var(--form-input-fixed-width, 100%);
  }
  :global(.fullWidth) .input :global(input) {
    box-sizing: border-box;
    width: 100%;
  }

  @container (max-width: 400px) {
    .form-item.layout-side.collapse-side {
      flex-direction: column;
      align-items: flex-start;
      gap: var(--form-label-vertical-gap, var(--space));
    }
    .form-item.layout-side.collapse-side .label {
      text-align: left;
    }
    .form-item.layout-side.collapse-side {
      width: auto;
      text-align: left;
      font-size: var(--font-size-small);
    }
    .form-item.layout-side.collapse-side {
      width: var(--form-input-fixed-width, var(--form-input-width));
    }
  }

  /* Scope field chrome to native text-entry controls. */
  .globalInputStyles :global(input:where(:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="color"]):not([type="file"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="image"]):not([type="hidden"]))) {
    @include typography-props(form-input, input, ui);
    @include field-props(form-input, input, field, control);
  }

  .globalInputStyles :global(select) {
    @include typography-props(form-input, select, input, ui);
    @include field-props(form-input, select, input, field, control);
  }

  .globalInputStyles :global(textarea) {
    @include typography-props(form-input, textarea, input, ui);
    @include field-props(form-input, textarea, input, field, control);
  }
</style>
