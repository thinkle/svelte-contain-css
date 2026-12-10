<script lang="ts">
  import Button from "$lib/controls/Button.svelte";
  import { type ColorPair, automaticText, contrast } from "../theme/contrast";

  export let pair: ColorPair;
  export let name: string;
  export let fg: string;
  export let bg: string;

  $: foreground = pair.fgAuto ? automaticText(pair.color, fg, bg) : pair.fg;
  $: ratio = contrast(foreground, pair.color);
</script>

<input type="color" bind:value={pair.color} aria-label="{name} background" />
<input
  type="color"
  value={foreground}
  on:input={(event) => {
    pair = { ...pair, fg: event.currentTarget.value, fgAuto: false };
  }}
  aria-label="{name} text"
/>
<code class:low={ratio < 4.5}>{ratio.toFixed(1)}:1</code>
{#if !pair.fgAuto}
  <Button on:click={() => (pair = { ...pair, fgAuto: true })}>Auto text</Button>
{/if}

<style>
  .low {
    color: var(--danger-text-fg, var(--danger-color));
  }
</style>
