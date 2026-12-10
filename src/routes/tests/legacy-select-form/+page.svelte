<script lang="ts">
  import { onMount } from "svelte";
  import { Fieldset, Form, FormItem, Select, TextArea } from "$lib/index";
  import "$lib/vars/defaults.css";

  let ready = false;
  let selection = "first";
  let label = "A long target label that does not fit in the field";
  let includeExtra = true;
  let layout: "side" | "above" = "side";
  let notes = "";

  onMount(() => { ready = true; });
</script>

<main data-ready={ready}>
  <div style="--select-width: 9rem">
    <Select bind:value={selection} matchMode="substring" typeaheadMode="filter">
      <option value="first">First option</option>
      <option value="target">{label}</option>
      <option value="disabled" disabled>Disabled option</option>
      {#if includeExtra}
        <option value="extra">Extra option</option>
      {/if}
    </Select>
  </div>
  <output data-testid="selection">{selection}</output>
  <button on:click={() => { label = "Renamed target label that is still very long"; }}>
    Rename target
  </button>
  <button on:click={() => { includeExtra = !includeExtra; }}>Toggle extra option</button>

  <button on:click={() => { layout = layout === "side" ? "above" : "side"; }}>
    Change form layout
  </button>
  <Form {layout} collapseSide={false}>
    <Fieldset globalInputStyles={false}>
      <FormItem data-testid="nested-form-item">
        <span slot="label">Notes</span>
        <TextArea bind:value={notes} />
      </FormItem>
    </Fieldset>
  </Form>
  <output data-testid="bound-notes">{notes}</output>
</main>
