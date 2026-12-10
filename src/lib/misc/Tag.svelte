<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { COLOR_VARS, PADDING_VARS, RADIUS_VARS, TYPOGRAPHY_VARS, type StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";

  const styleVars = [...COLOR_VARS, ...PADDING_VARS, ...RADIUS_VARS, ...TYPOGRAPHY_VARS] as const;
  interface $$Props extends HTMLAttributes<HTMLSpanElement>, StyleProps<typeof styleVars> {
    primary?: boolean;
    warning?: boolean;
    danger?: boolean;
    success?: boolean;
    info?: boolean;
    onclose?: (() => void) | null;
    closeLabel?: string;
  }

  export let primary = false;
  export let warning = false;
  export let danger = false;
  export let success = false;
  export let info = false;
  export let onclose: (() => void) | null = null;
  /** Describe what removing this tag does, for example "Remove Fiction". */
  export let closeLabel = "Remove";

  let className: unknown;
  let attrs: Record<string, unknown>;
  $: ({ class: className, ...attrs } = elementProps($$restProps, "tag", styleVars));
</script>

<span
  {...attrs}
  class={className ? `tag ${className}` : "tag"}
  class:closable={!!onclose}
  class:primary
  class:warning
  class:danger
  class:success
  class:info
>
  <slot />
  {#if onclose}
    <button type="button" class="close-button" aria-label={closeLabel} on:click={onclose}>
      <span aria-hidden="true">&times;</span>
    </button>
  {/if}
</span>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .tag {
    display: inline-block;
    align-self: flex-start;
    vertical-align: middle;
    @include color-props(tag, secondary);
    @include typography-props-bare(tag, small);
    @include box-props(tag);
    font-size: var(--tag-font-size, var(--font-size-tiny, 0.75rem));
    padding: var(--tag-padding, 0.2em 0.55em);
    margin-inline-start: var(--space);
    margin-inline-end: var(--space);
  }
  .tag.closable {
    display: inline-flex;
    align-items: center;
    gap: var(--tag-close-button-gap, 0.35em);
  }
  .tag .close-button {
    background: transparent;
    color: inherit;
    box-shadow: none;
    border: none;
    padding: 0;
    margin: 0;
    /* Square, so the focus ring and pointer target read as a button rather
       than tracking the width of the glyph. */
    inline-size: var(--tag-close-button-size, 1.25em);
    block-size: var(--tag-close-button-size, 1.25em);
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--tag-close-button-border-radius, 50%);
    font-size: inherit;
    line-height: 1;
    flex: none;
    @include clickable-cursor(tag-close-button, button);
    @include clickable-affordance-transition(tag-close-button, button);
  }

  /* The hover scrim takes its contrast from the tag foreground. */
  .tag .close-button::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-color: transparent;
    transition: background-color
      var(--tag-close-button-transition, var(--transition, 150ms));
  }
  .tag .close-button:hover::before {
    background-color: var(
      --tag-close-button-hover-bg,
      color-mix(in oklab, transparent, currentColor 18%)
    );
  }
  .tag .close-button:active::before {
    background-color: var(
      --tag-close-button-active-bg,
      color-mix(in oklab, transparent, currentColor 30%)
    );
  }

  /* Expand the pointer target without changing the visual size. */
  .tag .close-button::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    translate: -50% -50%;
    inline-size: max(100%, var(--tag-close-button-target-size, 24px));
    block-size: max(100%, var(--tag-close-button-target-size, 24px));
  }

  .tag .close-button:focus-visible {
    outline: var(--tag-close-button-focus-color, var(--focus-color, currentColor))
      solid var(--tag-close-button-focus-width, 2px);
    outline-offset: var(--tag-close-button-focus-offset, 0px);
    box-shadow: none;
  }
  .tag .close-button:focus-visible::before {
    background-color: var(
      --tag-close-button-hover-bg,
      color-mix(in oklab, transparent, currentColor 18%)
    );
  }
  .tag:first-child {
    margin-inline-start: 0;
  }
  .tag:last-child {
    margin-inline-end: 0;
  }
  .tag.primary {
    @include color-props(tag-primary, primary, tag);
  }
  .tag.warning {
    @include color-props(tag-warning, warning, tag);
  }
  .tag.danger {
    @include color-props(tag-danger, danger, tag);
  }
  .tag.success {
    @include color-props(tag-success, success, tag);
  }
  .tag.info {
    @include color-props(tag-info, info, tag);
  }
</style>
