<script lang="ts">
  import "$lib/vars/defaults.css";
  import { base } from "$app/paths";
  import TextLayout from "$lib/typography/TextLayout.svelte";
  import { reviewGroups } from "./themes";
</script>

<svelte:head>
  <title>Theme review | ContainCSS</title>
</svelte:head>

<TextLayout>
  <nav aria-label="Theming pages">
    <a href="{base}/">ContainCSS</a>
    <a href="{base}/theming">Custom theme editor</a>
  </nav>
  <h1>Theme review</h1>
  <p>Compare the same controls and surfaces across the bundled themes.</p>
  {#each reviewGroups as { label, themes }}
    <h2>{label}</h2>
    <ul>
      {#each themes as theme}
        <li><a href="{base}/review/{theme.slug}">{theme.name}</a></li>
      {/each}
    </ul>
  {/each}
</TextLayout>

<style>
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--gap, 1rem);
  }
</style>
