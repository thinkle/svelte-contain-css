<script lang="ts">
  export let checked: boolean | undefined = undefined;
  export let name: string = "";
  /* Styling properties */
  import { injectVars } from "$lib/util";
  /* svelte-ignore unused-export-let */
  export let bg: string | null = null;
  /* svelte-ignore unused-export-let */
  export let fg: string | null = null;
  /* svelte-ignore unused-export-let */
  export let padding: string | null = null;
  /* svelte-ignore unused-export-let */
  export let width: string | null = null;
  /* svelte-ignore unused-export-let */
  export let height: string | null = null;
  let style = injectVars($$props, "checkbox", [
    "bg",
    "fg",
    "padding",
    "width",
    "height",
  ]);

  export let value: any = undefined;
  export let group: any = undefined;

  // Determine if we're using group binding or checked binding
  $: useGroup = group !== undefined && value !== undefined;

  let ref: HTMLElement;
  let labelContent: string = "";

  $: {
    if (ref) {
      labelContent = ref.innerHTML;
    }
  }

  function handleGroupChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    if (input.checked) {
      group = [...(group || []), value];
    } else {
      group = (group || []).filter((entry: any) => entry !== value);
    }
  }
</script>

<div class="label-sizing-box" {style}>
  <label class="checkbox-item">
    {#if useGroup}
      <input
        name={name || undefined}
        type="checkbox"
        {value}
        checked={Array.isArray(group) && group.includes(value)}
        on:change={handleGroupChange}
        on:click
        on:blur
        on:focus
        on:focusin
        on:focusout
        {...$$restProps}
      />
    {:else}
      <input
        name={name || (ref && ref.textContent) || undefined}
        type="checkbox"
        bind:checked
        on:change
        on:click
        on:blur
        on:focus
        on:focusin
        on:focusout
        {...$$restProps}
      />
    {/if}
    <span bind:this={ref}><slot /></span>
  </label>
  <label class="invisible" aria-hidden="true">
    <input type="checkbox" checked={true} tabindex="-1" />
    <span>{@html labelContent}</span>
  </label>
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .label-sizing-box {
    position: relative;
    display: inline-block;
  }

  .label-sizing-box .checkbox-item {
    position: absolute;
    left: 0;
  }

  .label-sizing-box .invisible {
    position: static;
    pointer-events: none;
    visibility: hidden;
  }

  :root {
    /* Customize these variables for checkbox styling */
    --checkbox-check: "✓";
  }

  .offscreen,
  label {
    @include typography-props(checkbox, ui);
  }
  label {
    margin-left: var(--checkbox-padding, var(--padding));
  }

  .offscreen {
    visibility: visible;
    font-weight: var-with-fallbacks(
      --weight,
      checkbox-checked,
      checked,
      active
    );
    position: absolute;
  }

  label {
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    gap: var(--checkbox-space, var(--toggle-space, var(--space-md)));
    @include clickable-cursor(checkbox, clickable);
  }

  label span {
    width: var(--label-width);
  }

  label:has(input:checked) {
    font-weight: var-with-fallbacks(
      --weight,
      checkbox-checked,
      checked,
      active
    );
  }

  input[type="checkbox"] {
    //display:
    @include visually-hidden();
  }

  label:has(input:focus-visible) {
    @include focus-ring();
  }

  label::before {
    display: inline-grid;
    place-content: center;
    content: " ";
    width: var-with-fallbacks(--size, checkbox, font, 1em);
    height: var-with-fallbacks(--size, checkbox, font, 1em);
    @include color-props(checkbox, toggle, inactive, secondary);
    border: var-with-fallbacks(
      --border,
      checkbox,
      1px solid var(--border-color)
    );
    box-sizing: border-box;
    border-radius: var(--checkbox-radius, 0);
  }

  label {
    @include clickable-affordance-target("::before", checkbox, clickable);
  }

  label:has(input:checked)::before {
    @include color-props(checkbox-checked, toggle-on, primary, checkbox);
    border: var-with-fallbacks(--border, checkbox-checked, toggle-on, checkbox);
    box-sizing: border-box;
  }

  // Match the checked rule's specificity and use its background color.
  label:has(input:checked):hover:where(:not(:has(input:disabled)))::before {
    @include clickable-hover-affordance(checkbox, clickable);
  }

  label:has(input:checked):active:where(:not(:has(input:disabled)))::before {
    @include clickable-active-affordance(checkbox, clickable);
  }

  label:has(input:disabled) {
    cursor: not-allowed;
    opacity: var(--checkbox-disabled-opacity, 0.6);
    filter: grayscale(0.2);
  }

  label:has(input:disabled):hover::before,
  label:has(input:disabled):active::before {
    filter: none;
    box-shadow: none;
  }

  label:has(input:checked)::after {
    content: var(--checkbox-check, "✓");
    font-size: var-with-fallbacks(--size, checkbox-check, 0.875em);
    color: var-with-fallbacks(
      --fg,
      checkbox-checked,
      toggle-on,
      primary,
      checkbox
    );
    position: absolute;
    left: var(--checkbox-left-offset, 0.125em);
    animation: checkbox-check var(--checkbox-transition) ease-in-out;
  }

  @keyframes checkbox-check {
    0% {
      width: 0;
      overflow: hidden;
    }
    100% {
      width: var-with-fallbacks(--size, checkbox, toggle, font, 1em);
    }
  }

  @media (pointer: coarse) {
    label {
      min-height: var(--touch-row-size, 36px);
    }
  }
</style>
