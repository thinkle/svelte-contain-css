<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { COLOR_VARS, RADIUS_VARS, TYPOGRAPHY_VARS, type StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";

  const styleVars = [...COLOR_VARS, ...RADIUS_VARS, ...TYPOGRAPHY_VARS, "padding", "width", "height"] as const;
  interface $$Props extends HTMLAttributes<HTMLDivElement>, StyleProps<typeof styleVars> {}

  export let role: HTMLAttributes<HTMLDivElement>["role"] = "group";

  let className: unknown;
  let attrs: Record<string, unknown>;
  $: ({ class: className, ...attrs } = elementProps($$restProps, "grouped-toggle", styleVars));

  function trackTabStop(node: HTMLDivElement, groupRole: typeof role) {
    let observer: MutationObserver | undefined;

    function updateTabStop() {
      const radios = Array.from(
        node.querySelectorAll<HTMLButtonElement>("button.grouped-toggle-item[role=radio]"),
      ).filter((radio) => radio.closest('[role="radiogroup"]') === node);
      const enabled = radios.filter((radio) => !radio.disabled && radio.getAttribute("aria-disabled") !== "true");
      const checked = enabled.find((radio) => radio.getAttribute("aria-checked") === "true");
      const tabStop = checked ?? enabled[0] ?? radios.find((radio) => !radio.disabled);
      for (const radio of radios) {
        const tabIndex = radio === tabStop ? 0 : -1;
        if (radio.tabIndex !== tabIndex) radio.tabIndex = tabIndex;
      }
    }

    function update(value: typeof role) {
      observer?.disconnect();
      if (value !== "radiogroup") return;
      observer ??= new MutationObserver(updateTabStop);
      observer.observe(node, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["role", "aria-checked", "disabled", "aria-disabled", "tabindex"],
      });
      updateTabStop();
    }

    update(groupRole);
    return { update, destroy: () => observer?.disconnect() };
  }
</script>

<div {...attrs} class={className ? `grouped-toggle ${className}` : "grouped-toggle"} {role} use:trackTabStop={role}>
  <slot />
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .grouped-toggle {
    display: inline-flex;
    align-items: stretch;
    box-sizing: border-box;
    width: var(--grouped-toggle-width, fit-content);
    max-width: 100%;
    height: var(--grouped-toggle-height);
    padding: var(--grouped-toggle-padding, 0);
    @include color-props(grouped-toggle, control);
    @include typography-props-bare(grouped-toggle, ui);
    --_grouped-toggle-radius: var-with-fallbacks(--border-radius, grouped-toggle, 4px);
    border-radius: var(--_grouped-toggle-radius);
    overflow: hidden;
    border: var-with-fallbacks(
      --border,
      grouped-toggle,
      1px solid var(--border-color, rgba(127, 127, 127, 0.4))
    );
  }

  .grouped-toggle > :global(.tooltip-wrapper:first-child .grouped-toggle-item),
  .grouped-toggle > :global(svelte-css-wrapper:first-child .grouped-toggle-item) {
    border-inline-start: none;
    border-start-start-radius: var(--_grouped-toggle-radius);
    border-end-start-radius: var(--_grouped-toggle-radius);
  }

  .grouped-toggle > :global(.tooltip-wrapper:last-child .grouped-toggle-item),
  .grouped-toggle > :global(svelte-css-wrapper:last-child .grouped-toggle-item) {
    border-start-end-radius: var(--_grouped-toggle-radius);
    border-end-end-radius: var(--_grouped-toggle-radius);
  }
</style>
