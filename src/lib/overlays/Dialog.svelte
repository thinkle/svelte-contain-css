<script lang="ts">
  import { afterUpdate } from "svelte";
  import MiniButton from "$lib/controls/MiniButton.svelte";
  import { copyCSSVariables, injectVars } from "$lib/util";

  export let onClose = () => {};
  export let open = true;
  export let modal = true;
  export let dismissible = false;

  let style = injectVars($$props, "dialog", []);
  let dialogElement: HTMLDialogElement;
  let ref: HTMLDivElement;

  function handleBackdropClick(event: MouseEvent) {
    if (
      !dismissible ||
      !event.isTrusted ||
      event.target !== dialogElement ||
      !dialogElement.matches(":modal")
    ) {
      return;
    }

    const { left, right, top, bottom } = dialogElement.getBoundingClientRect();
    if (
      event.clientX < left || event.clientX > right ||
      event.clientY < top || event.clientY > bottom
    ) {
      dialogElement.close();
    }
  }

  function syncOpen(element: HTMLDialogElement, shouldOpen: boolean) {
    if (!element || element.open === shouldOpen) return;
    if (!shouldOpen) element.close();
    else if (modal) element.showModal();
    else element.show();
  }

  // Native closes report through the close event. Unrelated updates must not
  // reopen a dialog that the user has just closed.
  $: syncOpen(dialogElement, open);

  afterUpdate(() => {
    if (dialogElement?.open && ref) copyCSSVariables(ref, dialogElement);
  });
</script>

<section {style}>
  <div class="variable-placeholder" bind:this={ref}></div>
  <!-- Escape and the close button provide keyboard dismissal. -->
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
  <dialog bind:this={dialogElement} on:close={onClose} on:click={handleBackdropClick}>
    <div class="close-bar">
      <div class="close-button">
        <MiniButton type="button" aria-label="Close dialog" on:click={() => dialogElement.close()}>&times;</MiniButton>
      </div>
    </div>
    <slot />
  </dialog>
</section>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";
  .variable-placeholder {
    display: none;
  }
  .close-bar {
    position: sticky;
    top: var(--padding, 1rem);
    height: var(
      --dialog-padding,
      var(--mini-button-size, var(--icon-size, 32px))
    );
    display: flex;
    justify-content: flex-end;
    pointer-events: none;
  }
  .close-button {
    pointer-events: auto;
    top: 1rem;
    right: 1rem;
    z-index: 2;
  }
  dialog {
    @include box-props(dialog, top, container, block);
    @include color-props(dialog, top, container, block, surface-overlay);
    @include box-shadow(dialog, top, container, block);
    @include overlay-text-reset(dialog);
    --_dialog-edge: calc(var(--padding, 8px) * 2);
    --_dialog-available-height: calc(100vh - var(--_dialog-edge));
    min-width: min(calc(100vw - var(--_dialog-edge)), var(--dialog-min-width, 400px));
    max-width: min(calc(100vw - var(--_dialog-edge)), var(--dialog-max-width, 800px));
    min-height: min(var(--_dialog-available-height), var(--dialog-min-height, 300px));
    max-height: min(var(--_dialog-available-height), var(--dialog-max-height, 800px));
  }
  dialog:modal {
    margin-block: var(--dialog-margin-top, auto) var(--dialog-margin-bottom, auto);
  }
  @supports (height: 100dvh) {
    dialog {
      --_dialog-available-height: calc(100dvh - var(--_dialog-edge));
    }
  }
  ::backdrop {
    transition:
      background-color,
      backdrop-filter 3s ease-in-out;
    background-color: var(--dialog-underlay-color, rgba(0, 0, 0, 0.1));
    backdrop-filter: var(--dialog-underlay-filter, blur(2px));
  }

  section {
    display: contents;
  }
</style>
