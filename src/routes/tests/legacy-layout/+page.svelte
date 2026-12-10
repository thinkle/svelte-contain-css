<script lang="ts">
  import { onMount } from "svelte";
  import Page from "$lib/layout/Page.svelte";
  import Sidebar from "$lib/layout/Sidebar.svelte";
  import SidebarContainer from "$lib/layout/SidebarContainer.svelte";
  import SplitPane from "$lib/layout/SplitPane.svelte";
  import "$lib/vars/defaults.css";

  let sheetOpen: boolean | undefined;
  let branded = true;
  let ready = false;
  onMount(() => { ready = true; });
</script>

<div class="split-host" data-testid="split-host" data-ready={ready}>
  <SplitPane
    data-testid="fixed"
    class="fixture-split"
    style="padding: 7px"
    leftWidth="280px"
    gap="16px"
    resizerLabel="Resize the preview"
    resizeBehavior="preserve-left"
  >
    <div slot="left">Fixed pane</div>
    <div slot="right">Preview</div>
  </SplitPane>
  <SplitPane data-testid="ratio" leftWidth="2fr" gap="12px">
    <div slot="left">Proportional pane</div>
    <div slot="right">Preview</div>
  </SplitPane>
</div>

<SidebarContainer id="rail" height="180px">
  <Sidebar expandLabel="Show navigation" collapseLabel="Hide navigation">
    <a href="#rail">Navigation</a>
  </Sidebar>
  <main data-testid="rail-content">Content beside the rail</main>
</SidebarContainer>

<button type="button" on:click={() => (sheetOpen = !sheetOpen)}>Toggle filters externally</button>
<output data-testid="sheet-open">{String(sheetOpen)}</output>
<SidebarContainer right height="180px">
  <Sidebar
    data-testid="filter-sheet"
    class="filters"
    style="--sidebar-width: 168px"
    right
    overlay
    sheetButton="button"
    bind:open={sheetOpen}
    expandLabel="Show filters"
    collapseLabel="Hide filters"
  >
    <button type="button">Filter results</button>
  </Sidebar>
  <main data-testid="overlay-content">Content behind the sheet</main>
</SidebarContainer>

<button type="button" on:click={() => (branded = !branded)}>Replace header and footer</button>
<div data-testid="compact-page">
  <Page right width="100%" height="300px" contentPadding="12px">
    <svelte:fragment slot="header">
      {#if branded}
        <div class="branded" data-testid="custom-header">Custom header</div>
      {:else}
        <div class="plain" data-testid="plain-header">Plain header</div>
      {/if}
    </svelte:fragment>
    <Sidebar slot="sidebar" right expandLabel="Show Page tools" collapseLabel="Hide Page tools">
      <p>Page tools</p>
    </Sidebar>
    <p>Page content</p>
    <svelte:fragment slot="footer">
      {#if branded}
        <div class="branded" data-testid="custom-footer">Custom footer</div>
      {:else}
        <div class="plain" data-testid="plain-footer">Plain footer</div>
      {/if}
    </svelte:fragment>
  </Page>
</div>

<SidebarContainer height="1500px">
  <Sidebar data-testid="sticky-sheet" sticky overlay style="--sidebar-sheet-top: 20px; --sidebar-sheet-max-height: 240px">
    {#each Array(40) as _, i}
      <p>Filter {i + 1}</p>
    {/each}
  </Sidebar>
  <main>Long content beside a sticky sheet</main>
</SidebarContainer>

<style>
  .split-host { container-type: inline-size; }
  .branded { position: sticky; top: 0; }
  .branded::before { content: "BRAND"; }
  .branded::after { content: "END"; }
  .plain { background: #e0edff; color: #111; }
  [data-testid="compact-page"] { max-width: 400px; }
</style>
