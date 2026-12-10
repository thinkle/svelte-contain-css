<script lang="ts">
  import { setContext } from "svelte";
  import { writable } from "svelte/store";
  import { formItemContext, getFormItemDefaults, type FormItemDefaults } from "./formItemContext";

  export let layout: FormItemDefaults["layout"] = undefined;
  export let collapseSide: FormItemDefaults["collapseSide"] = undefined;
  export let fullWidth: FormItemDefaults["fullWidth"] = undefined;
  export let globalInputStyles: FormItemDefaults["globalInputStyles"] = undefined;
  export let multiline: FormItemDefaults["multiline"] = undefined;

  const parentDefaults = getFormItemDefaults();
  const defaults = writable<FormItemDefaults>({});
  setContext(formItemContext, defaults);

  $: defaults.set({
    layout: layout ?? $parentDefaults.layout,
    collapseSide: collapseSide ?? $parentDefaults.collapseSide,
    fullWidth: fullWidth ?? $parentDefaults.fullWidth,
    globalInputStyles: globalInputStyles ?? $parentDefaults.globalInputStyles,
    multiline: multiline ?? $parentDefaults.multiline,
  });
</script>

<slot />
