<script lang="ts">
  import { onMount } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import type { StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";
  import Tooltip from "../overlays/Tooltip.svelte";
  import { groupedItemDescriptionId, groupedItemStyleVars } from "./groupedToggle";

  interface $$Props extends Omit<HTMLButtonAttributes, "disabled" | "type" | "value" | "role" | "aria-checked" | "aria-disabled" | "tabindex">,
    StyleProps<typeof groupedItemStyleVars> {
    checked?: boolean;
    group?: unknown;
    value?: unknown;
    disabled?: boolean;
    disabledReason?: string;
    onclick?: (event: MouseEvent) => void;
  }

  export let checked = false;
  export let group: unknown = undefined;
  export let value: unknown = undefined;
  export let disabled = false;
  export let disabledReason = "";
  export let onclick: $$Props["onclick"] = undefined;

  let descriptionId: string;
  let className: unknown;
  let describedBy: unknown;
  let attrs: Record<string, unknown>;

  $: ({ class: className, "aria-describedby": describedBy, ...attrs } =
    elementProps($$restProps, "grouped-toggle-item", groupedItemStyleVars));
  $: usesGroup = value !== undefined;
  $: isChecked = usesGroup ? group === value : checked;
  $: showReason = disabled && disabledReason.length > 0;
  $: description = [describedBy, showReason && descriptionId].filter(Boolean).join(" ") || undefined;
  onMount(() => { descriptionId = groupedItemDescriptionId(); });

  function handleClick(event: MouseEvent) {
    if (disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (usesGroup) group = value;
    onclick?.(event);
  }

  function handleKeydown(event: KeyboardEvent) {
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
    const backward = event.key === "ArrowLeft" || event.key === "ArrowUp";
    const home = event.key === "Home";
    const end = event.key === "End";
    if (!forward && !backward && !home && !end) return;

    const button = event.currentTarget as HTMLButtonElement;
    const groupElement = button.closest('[role="radiogroup"]');
    if (!groupElement) return;
    const radios = Array.from(
      groupElement.querySelectorAll<HTMLButtonElement>('button.grouped-toggle-item[role="radio"]:not(:disabled)'),
    ).filter((radio) => radio.closest('[role="radiogroup"]') === groupElement);
    const index = radios.indexOf(button);
    if (index === -1) return;

    let nextIndex;
    if (home) nextIndex = 0;
    else if (end) nextIndex = radios.length - 1;
    else nextIndex = (index + (forward ? 1 : -1) + radios.length) % radios.length;

    event.preventDefault();
    radios[nextIndex].focus();
    radios[nextIndex].click();
  }
</script>

<Tooltip tooltipText={disabledReason} tooltipDisabled={!showReason}>
  <button
    {...attrs}
    type="button"
    class={className ? `grouped-toggle-item ${className}` : "grouped-toggle-item"}
    class:checked={isChecked}
    disabled={disabled && !showReason}
    aria-disabled={showReason || undefined}
    aria-describedby={description}
    role="radio"
    aria-checked={isChecked}
    tabindex={isChecked && !disabled ? 0 : -1}
    on:click={handleClick}
    on:click
    on:focus
    on:blur
    on:keydown={handleKeydown}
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

    &:focus-visible {
      outline-color: var(--grouped-radio-item-focus-color, var(--primary-bg, var(--focus-color, -webkit-focus-ring-color)));
    }
  }
</style>
