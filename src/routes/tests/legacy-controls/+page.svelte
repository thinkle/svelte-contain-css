<script lang="ts">
  import { onMount } from "svelte";
  import { FormItem, FormProvider, GroupedRadioItem, GroupedToggle, GroupedToggleItem, Progress, Tag, TextArea } from "$lib/index";
  import "$lib/vars/defaults.css";

  let ready = false;
  let group = "left";
  let checked = false;
  let visible = true;
  let notes = "";
  onMount(() => { ready = true; });
</script>

<main data-ready={ready}>
  <GroupedToggle role="radiogroup" aria-label="Alignment">
    <GroupedRadioItem bind:group value="left">Left</GroupedRadioItem>
    <GroupedRadioItem bind:group value="center" disabled>Center</GroupedRadioItem>
    <GroupedRadioItem bind:group value="right">Right</GroupedRadioItem>
  </GroupedToggle>
  <output data-testid="alignment">{group}</output>
  <GroupedToggle aria-label="Formatting">
    <GroupedToggleItem bind:checked>Bold</GroupedToggleItem>
  </GroupedToggle>

  <FormProvider>
    <FormItem>
      <span slot="label">Notes</span>
      <TextArea bind:value={notes} aria-label="Notes" rows={3} />
    </FormItem>
  </FormProvider>
  <output data-testid="notes">{notes}</output>

  <Progress max={10} value={4} progressLabel="Upload" />
  {#if visible}
    <Tag closeLabel="Remove draft" onclose={() => { visible = false; }}>Draft</Tag>
  {/if}
</main>
