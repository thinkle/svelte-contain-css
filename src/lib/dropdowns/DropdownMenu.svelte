<script context="module" lang="ts">
  var idPostfix = 1;

  /**
   * How the type-ahead search buffer is compared against each item's text.
   *  - "prefix"    : item text must start with the query (default, classic
   *                  <select> behavior)
   *  - "word"      : any whitespace-delimited word in the item must start with
   *                  the query -- typing "Boo" matches "Foo Boo Baz"
   *  - "substring" : query may appear anywhere in the item text
   */
  export type MatchMode = "prefix" | "word" | "substring";
  /**
   * What a type-ahead match does:
   *  - "focus"  : move focus to the first matching item (default)
   *  - "filter" : hide non-matching items so the list shrinks as you type;
   *               focus follows the first remaining match
   */
  export type TypeaheadMode = "focus" | "filter";
</script>

<script lang="ts">
  import { cssProperties } from "$lib/cssprops";
  import MenuList from "$lib/layout/MenuList.svelte";
  import { elementProps } from "$lib/util";
  import {
    COLOR_VARS,
    TYPOGRAPHY_VARS,
  } from "$lib/styleProps";
  import { onDestroy } from "svelte";

  const id = "contain-dropdown-menu-" + ++idPostfix;

  export let matchMode: MatchMode = "prefix";
  export let typeaheadMode: TypeaheadMode = "focus";
  export let menuRole: "menu" | undefined = undefined;
  export let bg: string | null = null;
  export let fg: string | null = null;
  export let padding: string | null = null;
  export let width: string | null = null;
  export let height: string | null = null;
  export let triggerBg: string | null = null;
  export let triggerFg: string | null = null;
  export let triggerPadding: string | null = null;

  let className = "";
  export { className as class };

  const menuVariables = [
    ...COLOR_VARS, ...TYPOGRAPHY_VARS, "padding", "width", "height",
    "triggerBg", "triggerFg", "triggerPadding",
  ];
  $: attributes = elementProps(
    { ...$$restProps, bg, fg, padding, width, height, triggerBg, triggerFg, triggerPadding },
    "menu",
    menuVariables,
  );

  let buttonElement: HTMLButtonElement;
  let dropdownContentElement: HTMLDivElement;
  let popoverDiv: HTMLDivElement;
  let isOpen = false;

  function computePosition() {
    if (!isOpen) return;
    const trigger = buttonElement.getBoundingClientRect();
    const content = dropdownContentElement.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    const below = Math.max(0, viewportHeight - trigger.bottom);
    const above = Math.max(0, trigger.top);
    const openAbove = content.height > below && above > below;
    const availableHeight = openAbove ? above : below;
    const top = openAbove
      ? Math.max(0, trigger.top - Math.min(content.height, availableHeight))
      : Math.max(0, trigger.bottom);
    const left = Math.max(0, Math.min(trigger.left, viewportWidth - content.width));
    popoverDiv.style.top = `${top}px`;
    popoverDiv.style.left = `${left}px`;
    popoverDiv.style.maxHeight = `${availableHeight}px`;
  }

  function dismissPopover(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("[disabled], [aria-disabled='true']")) return;
    popoverDiv.hidePopover();
  }

  function handleToggle() {
    isOpen = popoverDiv.matches(":popover-open");
    if (isOpen) {
      injectVariablesIntoDropdown();
      computePosition();
    } else {
      clearSearch();
    }
  }

  let searchString = "";
  let clearTimer: ReturnType<typeof setTimeout> | undefined;
  function clearSearch() {
    clearTimeout(clearTimer);
    clearTimer = undefined;
    searchString = "";
    clearFilter();
  }

  const timeoutAfterMS = 2500; // 2.5 seconds seems more humane

  function scheduleSearchClear() {
    // In filter mode the buffer is a live filter, not a transient jump target --
    // auto-clearing it mid-scroll would make the list flicker back to full
    // length. It persists until Escape, close, or Backspace to empty.
    if (typeaheadMode === "filter") return;
    clearTimeout(clearTimer);
    clearTimer = setTimeout(clearSearch, timeoutAfterMS);
  }
  function handleKeystroke(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof Element &&
        event.target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (!isOpen && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    if (event.key === "Backspace" && searchString) {
      event.preventDefault();
      searchString = searchString.slice(0, -1);
      applySearch();
      scheduleSearchClear();
    } else if (event.key.length == 1) {
      if (searchString || event.key != " ") {
        searchString += event.key;
        applySearch();
        scheduleSearchClear();
      }
    } else if (event.key === "Escape") {
      clearSearch();
      popoverDiv.hidePopover();
      buttonElement.focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); // Prevent default to stop scrolling the page
      // In filter mode the buffer stays live so arrow keys (and Tab) cycle
      // through the *filtered* rows -- type a few letters, then arrow down to
      // the one you saw. In focus mode a navigation key ends the type-ahead.
      if (typeaheadMode !== "filter") clearSearch();
      navigateMenu(event.key);
    } else if (typeaheadMode !== "filter") {
      // Tab, Enter, Home/End, etc. -- end a focus-mode type-ahead session.
      // Filter mode keeps the filter until Escape, close, or Backspace-to-empty.
      clearSearch();
    }
  }

  /** Route the current buffer to whichever behavior this menu is configured for. */
  function applySearch() {
    if (typeaheadMode === "filter") {
      applyFilter(searchString);
    }
    if (!searchString) return;
    const matched = maybeFocusMatch(searchString);
    // In filter mode a filtered-out item may have been holding focus; if nothing
    // matched, park focus on the trigger so keystrokes still reach this <nav>
    // (Backspace to recover, Escape to close).
    if (!matched && typeaheadMode === "filter") buttonElement?.focus();
  }

  /** Does `text` satisfy `query` under the active {@link matchMode}? */
  function textMatches(text: string, query: string): boolean {
    if (!query) return true;
    const haystack = text.toLowerCase();
    const needle = query.toLowerCase();
    if (matchMode === "substring") return haystack.includes(needle);
    if (matchMode === "word")
      return haystack.split(/\s+/).some((word) => word.startsWith(needle));
    return haystack.startsWith(needle); // "prefix"
  }

  function getFocusableItems(visibleOnly = false): HTMLElement[] {
    if (!dropdownContentElement) return [];
    let items = Array.from(
      dropdownContentElement.querySelectorAll<HTMLElement>(
        "button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])",
      ),
    );
    if (visibleOnly) items = items.filter((el) => el.closest("[hidden]") === null);
    return items;
  }

  /** The row we hide/show for a given item -- its wrapping <li>, or the item. */
  function itemRow(el: HTMLElement): HTMLElement {
    return (el.closest("li") as HTMLElement | null) ?? el;
  }

  function applyFilter(query: string) {
    if (!dropdownContentElement) return;
    if (!query) {
      clearFilter();
      return;
    }
    const rows = new Map<HTMLElement, boolean>();
    for (const el of getFocusableItems()) {
      const row = itemRow(el);
      rows.set(row, Boolean(rows.get(row)) || textMatches(el.textContent?.trim() ?? "", query));
    }
    for (const [row, matches] of rows) {
      if (matches && row.dataset.typeaheadFiltered) {
        delete row.dataset.typeaheadFiltered;
        row.hidden = false;
      } else if (!matches && !row.hidden) {
        row.hidden = true;
        row.dataset.typeaheadFiltered = "true";
      }
    }
    // The popover just changed height; keep it anchored under the trigger.
    computePosition();
  }

  /** Undo {@link applyFilter}, leaving any consumer-set `hidden` rows alone. */
  function clearFilter() {
    if (!dropdownContentElement) return;
    const hiddenRows = dropdownContentElement.querySelectorAll<HTMLElement>(
      "[data-typeahead-filtered]",
    );
    for (const row of hiddenRows) {
      delete row.dataset.typeaheadFiltered;
      row.hidden = false;
    }
    if (hiddenRows.length) computePosition();
  }

  function maybeFocusMatch(searchString: string): boolean {
    for (const element of getFocusableItems(true)) {
      if (element.textContent && textMatches(element.textContent.trim(), searchString)) {
        if (element.focus) {
          element.focus();
          return true;
        }
      }
    }
    return false;
  }
  function navigateMenu(direction: string) {
    if (!popoverDiv.matches(":popover-open")) {
      buttonElement.click();
      if (!popoverDiv.matches(":popover-open")) return;
    }
    const focusableItems = getFocusableItems(true);
    if (!focusableItems.length) return;
    const index = focusableItems.indexOf(document.activeElement as HTMLElement);
    const step = direction === "ArrowDown" ? 1 : -1;
    const next = index === -1
      ? (step === 1 ? 0 : focusableItems.length - 1)
      : (index + step + focusableItems.length) % focusableItems.length;
    focusableItems[next].focus();
  }

  function injectVariablesIntoDropdown() {
    const triggerStyle = getComputedStyle(buttonElement);
    for (const prop of cssProperties) {
      if (!prop.startsWith("--")) continue;
      const value = triggerStyle.getPropertyValue(prop).trim();
      if (value) dropdownContentElement.style.setProperty(prop, value);
      else dropdownContentElement.style.removeProperty(prop);
    }
    dropdownContentElement.style.setProperty(
      "--dropdown-menu-min-width",
      `${buttonElement.getBoundingClientRect().width}px`,
    );
  }

  onDestroy(() => clearTimeout(clearTimer));
</script>

<svelte:window on:resize={computePosition} on:scroll|capture={computePosition} />

<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
<nav
  {...attributes}
  class={["dropdown-menu", className].filter(Boolean).join(" ")}
  class:open={isOpen}
  on:keydown={handleKeystroke}
>
  <button
    bind:this={buttonElement}
    popovertarget={id}
    type="button"
    aria-haspopup={menuRole}
    aria-expanded={isOpen}
    aria-controls={id}
  >
    <span class="trigger-label"><slot name="label">Menu</slot></span>
  </button>
  <div {id} bind:this={popoverDiv} class="dropdown-container" popover="auto" on:toggle={handleToggle}>
    {#if searchString}
      <div class="search-hint-wrapper">
        <div class="search-hint" aria-hidden="true">{searchString}</div>
      </div>
    {/if}
    <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
    <div class="dropdown-content" bind:this={dropdownContentElement} on:click={dismissPopover}>
      <MenuList role={menuRole}><slot /></MenuList>
    </div>
  </div>
</nav>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  button {
    @include color-props(menu-trigger, menu, button, container, surface, $family: false);
    @include box-props-square(menu-trigger, button, control);
    @include clickable(menu-trigger, menu, button, control);
    @include focusable();
    position: relative;
    /* In a crowded row (a toolbar, a phone-width header) the trigger gives
       way before its neighbours do: never wider than the space it was given,
       its label on one line and truncated with an ellipsis (below). */
    max-width: 100%;
  }
  /* The clipping lives on this inner span, not the button, and it is
     `clip`, not `hidden`: `hidden` makes a scroll container, and a scroll
     container's text is skipped when the button works out its baseline, which
     then falls to the button's bottom edge and lifts the trigger (and a
     Select) out of line with the fields and text beside it. `clip` cuts the
     overflow without that, and still counts as overflow for the ellipsis.
     `hidden` first for browsers that don't know `clip`. */
  .trigger-label {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    overflow: clip;
    text-overflow: ellipsis;
  }

  .dropdown-menu {
    @include typography-props(menu, ui);
  }
  .dropdown-container {
    /* The popover is a DOM child of the <nav>, which sits wherever the menu
       was placed; stop that spot's white-space, alignment, weight etc. from
       reaching the list. First, so pointer-events below still wins. The
       menu's own typography vars still apply to .menu inside. */
    @include overlay-text-reset(dropdown-menu, menu, container);
    box-sizing: border-box;
    opacity: 0;
    pointer-events: none;
    transition: var(--dropdown-transition, 150ms) opacity;
    @include custom-scrollbar(dropdown-menu, menu);
    overflow-x: hidden;
  }

  .dropdown-container:popover-open {
    opacity: 1;
    pointer-events: all;
    position: fixed;
    inset: 0 auto auto 0;
    overflow-y: auto;
    overflow-x: hidden;
  }
  .dropdown-content {
    // Ensure menu is at least trigger width, but allow wider requested widths
    width: max(
      var(--dropdown-menu-min-width, 12em),
      var(--dropdown-menu-width, 12em)
    );
    max-width: 100vw;
    @include color-props(dropdown-menu, menu, container, surface-overlay);
    @include box-shadow(dropdown-menu, dropdown);
    @include box-props-square-border(dropdown-menu, menu, container);
    padding: 0;
    overflow: hidden;
  }

  // Transient echo of the type-ahead search buffer. Anchored to the popover
  // container (position: fixed when open) so it overlays the list rather
  // than pushing it down, and sits outside .dropdown-content's clip.
  // Styled as a compact chip, matching Tag.svelte's conventions. Purely
  // visual -- focus is already moved to the matched item for AT users.
  .search-hint-wrapper {
    position: sticky;
    top: 0;
    right: 0;
    height: 0;
  }

  .search-hint {
    z-index: 2;
    position: absolute;
    right: 0;
    pointer-events: none;
    width: fit-content;
    max-width: calc(100% - 2 * var(--search-hint-offset, 4px));
    @include color-props(search-hint, tag, control);
    @include typography-props-bare(search-hint, tag, ui);
    @include box-props(search-hint, tag);
    font-size: var(--search-hint-font-size, var(--font-size-tiny, 0.75rem));
    padding: var(--search-hint-padding, 0.2em 0.55em);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    border-radius: var(--search-hint-radius, var(--border-radius, 4px));
    @include box-shadow(search-hint, dropdown);
    opacity: var(--search-hint-opacity, 0.95);
  }

  .dropdown-content :global(button),
  .dropdown-content :global(a),
  .dropdown-content :global(button span),
  .dropdown-content :global(a span) {
    white-space: var(--dropdown-wrap-mode, normal);
    overflow-wrap: anywhere;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dropdown-content :global([data-typeahead-filtered]) {
    display: none;
  }

  nav {
    position: relative;
    /* Lets a flex/grid parent shrink the menu below its label's width, so the
       trigger's ellipsis can kick in instead of the row overflowing. */
    min-width: 0;
    max-width: 100%;
  }

  [popover]:popover-open {
    margin: 0;
    padding: 0;
    border: none;
  }

  /* The trigger is a button to a finger as much as a Button is, so it takes
     the same touch-screen minimum (see Button). */
  @media (pointer: coarse) {
    button {
      min-height: var(--button-height, var(--touch-target-size, 44px));
    }
  }
</style>
