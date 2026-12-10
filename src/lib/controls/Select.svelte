<script lang="ts">
  import DropdownMenu from "$lib/dropdowns/DropdownMenu.svelte";
  import { onMount, tick } from "svelte";

  export let value: any;
  let selectElement: HTMLSelectElement;
  let resizeObserver: ResizeObserver;
  let targetWidth = 0;
  let optionButtons: (HTMLLIElement | null)[] = [];

  onMount(() => {
    const observer = new MutationObserver(updateOptions);
    observer.observe(selectElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["data-html", "value", "label", "selected"],
    });
    resizeObserver = new ResizeObserver(updateTargetWidth);
    updateOptions();

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
    };
  });

  // Run after Svelte has updated the list and its element bindings.
  async function observeOptionButtons(currentOptions: typeof options) {
    await tick();
    if (!selectElement || currentOptions !== options) return;
    resizeObserver.disconnect();
    for (const button of optionButtons.slice(0, currentOptions.length)) {
      if (button) resizeObserver.observe(button);
    }
    updateTargetWidth();
  }

  let options: { value: string; html: string }[] = [];
  let activeOption: { value: string; html: string } | null = null;

  function updateOptions() {
    if (!selectElement) {
      return;
    }
    options = Array.from(selectElement.options, (option) => ({
      value: option.value,
      html: (option.dataset.html ?? option.innerHTML).trim(),
    }));
    activeOption = options[selectElement.selectedIndex] ?? null;
    observeOptionButtons(options);
  }

  function updateTargetWidth() {
    let maxWidth = 0;
    for (const button of optionButtons.slice(0, options.length)) {
      if (button && button.offsetWidth > maxWidth) {
        maxWidth = button.offsetWidth;
      }
    }
    targetWidth = maxWidth || 150; // Fallback width if measurement fails
  }

  function setValue(idx: number) {
    selectElement.selectedIndex = idx;
    selectElement.dispatchEvent(new Event("change", { bubbles: true }));
    activeOption = options[idx];
  }

  async function updateOption(value: any) {
    await tick();
    if (selectElement) {
      activeOption = options[selectElement.selectedIndex] ?? null;
    }
  }

  $: updateOption(value);
</script>

<select bind:value on:change bind:this={selectElement} {...$$restProps}>
  <slot />
</select>
<div class="dropdown-wrapper" style:--target-width="{targetWidth}px">
  <DropdownMenu>
    <span class="select-dropdown" slot="label">
      <span class="select-dropdown-label">
        {#if activeOption}{@html activeOption.html}{:else}-{/if}
      </span>
    </span>
    {#each options as option, index}
      <li bind:this={optionButtons[index]}>
        <button type="button" on:click={() => setValue(index)}>
          <span>{@html option.html}</span>
        </button>
      </li>
    {/each}
  </DropdownMenu>
</div>

<style lang="scss">
  @import "$lib/sass/_fields.scss";
  select,
  .dropdown-wrapper > :global(.dropdown-menu > button) {
    @include typography-props(select, input, ui);
    @include field-props(select, input, field, control);
    width: var(
      --select-width,
      var(--target-width, var(--dropdown-menu-width, min(12em, 100vw)))
    );
    text-overflow: ellipsis;
  }
  button {
    @include focusable();
  }
  .select-dropdown-label {
    // A scroll container does not expose its text baseline.
    min-width: 0;
    overflow: hidden;
    overflow: clip;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .select-dropdown {
    display: inline-flex;
    min-width: 0;
    width: 100%;
    box-sizing: border-box;
  }
  .dropdown-wrapper {
    @include color-props(select, input, menu, control, container);
  }
  .dropdown-menu :global(.dropdown-menu) > :global(button) {
    background-color: inherit;
    color: inherit;
  }
  .select-dropdown {
    position: relative;
  }
  .select-dropdown::after {
    content: var(--select-arrow, "⌄");
    margin-left: auto;
    transform: var(--select-arrow-transform, scaleX(1.5) translateY(-70%));
    display: inline-grid;
    width: var(--select-dropdown-arrow-width, 1em);
    place-content: center;
    position: absolute;
    right: var(--select-arrow-right-offset, calc(-0.5 * var(--padding)));
    top: 50%;
  }

  .select-dropdown-label {
    padding-right: var(--select-dropdown-arrow-width, 1em);
  }

  :global(.open) .select-dropdown::after {
    transform: rotate(180deg) scaleX(1.5);
  }

  select {
    display: none;
  }
  .dropdown-wrapper {
    display: contents;
  }

  @include responsive-content($max-width: 600px) {
    select {
      display: inline-block;
    }
    .dropdown-wrapper {
      display: none;
    }
  }
</style>
