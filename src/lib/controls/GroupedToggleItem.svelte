<script lang="ts">
  import { onMount } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import type { StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";
  import Tooltip from "../overlays/Tooltip.svelte";
  import { groupedItemDescriptionId, groupedItemStyleVars } from "./groupedToggle";

  interface $$Props extends Omit<HTMLButtonAttributes, "disabled" | "type" | "aria-pressed" | "aria-disabled">,
    StyleProps<typeof groupedItemStyleVars> {
    checked?: boolean;
    disabled?: boolean;
    disabledReason?: string;
    onclick?: (event: MouseEvent) => void;
  }

  export let checked = false;
  export let disabled = false;
  export let disabledReason = "";
  export let onclick: $$Props["onclick"] = undefined;

  let descriptionId: string;
  let className: unknown;
  let describedBy: unknown;
  let attrs: Record<string, unknown>;

  $: ({ class: className, "aria-describedby": describedBy, ...attrs } =
    elementProps($$restProps, "grouped-toggle-item", groupedItemStyleVars));
  $: showReason = disabled && disabledReason.length > 0;
  $: description = [describedBy, showReason && descriptionId].filter(Boolean).join(" ") || undefined;
  onMount(() => { descriptionId = groupedItemDescriptionId(); });

  function handleClick(event: MouseEvent) {
    if (disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    checked = !checked;
    onclick?.(event);
  }
</script>

<Tooltip tooltipText={disabledReason} tooltipDisabled={!showReason}>
  <button
    {...attrs}
    type="button"
    class={className ? `grouped-toggle-item ${className}` : "grouped-toggle-item"}
    class:checked
    disabled={disabled && !showReason}
    aria-disabled={showReason || undefined}
    aria-describedby={description}
    aria-pressed={checked}
    on:click={handleClick}
    on:click
    on:focus
    on:blur
    on:keydown
  >
    <slot />
  </button>
  {#if showReason && descriptionId}
    <span id={descriptionId} hidden>{disabledReason}</span>
  {/if}
</Tooltip>

<style lang="scss">
  @import "$lib/sass/_grouped-toggle.scss";

  .grouped-toggle-item {
    @include grouped-toggle-segment;
  }
</style>
