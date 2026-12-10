<script lang="ts">
  import type { HTMLTextareaAttributes } from "svelte/elements";
  import { COLOR_VARS, PADDING_VARS, RADIUS_VARS, TYPOGRAPHY_VARS, type StyleProps } from "$lib/styleProps";
  import { elementProps } from "$lib/util";

  const styleVars = [...COLOR_VARS, ...PADDING_VARS, ...RADIUS_VARS, ...TYPOGRAPHY_VARS, "width", "border", "minHeight", "maxHeight", "resize"] as const;
  interface $$Props extends HTMLTextareaAttributes, StyleProps<typeof styleVars> {
    value?: string;
    placeholder?: string;
  }

  export let value = "";
  export let placeholder = "";

  $: attrs = elementProps($$restProps, "textarea", styleVars);

  function autoGrow(node: HTMLTextAreaElement, _value: string) {
    if (typeof CSS !== "undefined" && CSS.supports("field-sizing", "content")) return;

    function resize() {
      const style = getComputedStyle(node);
      const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      node.style.setProperty("--_textarea-content-height", "auto");
      node.style.setProperty("--_textarea-content-height", `${node.scrollHeight + borders}px`);
    }

    // Reflow text at the new width without reacting to the height we set.
    let width = node.clientWidth;
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => {
      const currentWidth = node.clientWidth;
      if (currentWidth === width) return;
      width = currentWidth;
      resize();
    });
    observer?.observe(node);
    resize();

    return {
      update: () => { queueMicrotask(resize); },
      destroy: () => observer?.disconnect(),
    };
  }
</script>

<textarea
  rows={1}
  bind:value
  {placeholder}
  {...attrs}
  use:autoGrow={value}
  on:input
  on:change
  on:blur
  on:focus
  on:keydown
></textarea>

<style lang="scss">
  @import "$lib/sass/_fields.scss";

  textarea {
    @include typography-props(textarea, input, ui);
    @include field-props(textarea, input, field, control);
    width: var(--textarea-width, 100%);
    max-width: 100%;
    field-sizing: content;
    height: var(--_textarea-content-height, auto);
    min-height: var(--textarea-min-height, 4lh);
    max-height: var(--textarea-max-height, 20lh);
    resize: var(--textarea-resize, vertical);
  }
</style>
