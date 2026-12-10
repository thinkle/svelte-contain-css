<script lang="ts">
  import "$lib/vars/defaults.css";
  import { base } from "$app/paths";
  import { onMount } from "svelte";
  import {
    Bar, Button, Card, Checkbox, Dialog, DropdownMenu, Input, MenuList,
    Surface, TabBar, TabItem, Table, Tag, TextLayout, Tooltip,
  } from "$lib/index";
  import ThemeStyle from "../../theme/ThemeStyle.svelte";
  import { reviewThemes } from "../themes";
  import { reviewScenarios, type ReviewScenario } from "../scenarios";
  import type { PageData } from "./$types";

  export let data: PageData;

  let scenario = "";
  $: activeScenario = reviewScenarios.find(({ id }) => id === scenario);

  function readScenario() {
    const hash = window.location.hash;
    if (!hash) scenario = "";
    else if (hash.startsWith("#scenario=")) {
      const id = hash.slice("#scenario=".length);
      scenario = reviewScenarios.some((entry) => entry.id === id) ? id : "";
    }
  }

  function chooseScenario(id: string) {
    scenario = id;
    window.location.hash = id ? `scenario=${id}` : "";
  }

  function scenarioLink(entry: ReviewScenario) {
    return `#scenario=${entry.id}`;
  }

  onMount(() => {
    readScenario();
    window.addEventListener("hashchange", readScenario);
    return () => window.removeEventListener("hashchange", readScenario);
  });

  let showDialog = false;
  let tab = "Overview";
  let query = "";
  const rows = [
    { name: "Palette", description: "Review role and surface colors", status: "Ready" },
    { name: "Controls", description: "Check input and focus states", status: "In progress" },
    { name: "Overlays", description: "Open the menu and dialog", status: "Ready" },
  ];
  $: visibleRows = rows.filter((row) =>
    `${row.name} ${row.description} ${row.status}`.toLowerCase().includes(query.toLowerCase()),
  );
</script>

<svelte:head>
  <title>{data.theme.name} theme review | ContainCSS</title>
</svelte:head>

<ThemeStyle id="review-theme-style" css={data.theme.css} />

<main>
  <nav aria-label="Theme review navigation">
    <a href="{base}/review">All themes</a>
    <DropdownMenu>
      <span slot="label">{data.theme.name}</span>
      {#each reviewThemes as theme}
        <li>
          <a href="{base}/review/{theme.slug}{activeScenario ? scenarioLink(activeScenario) : ""}" aria-current={theme.slug === data.theme.slug ? "page" : undefined}>
            {theme.name}
          </a>
        </li>
      {/each}
    </DropdownMenu>
    <label>
      Scenario
      <select
        value={scenario}
        on:change={(event) => chooseScenario(event.currentTarget.value)}
      >
        <option value="">Design system</option>
        {#each reviewScenarios as entry}
          <option value={entry.id}>{entry.title}</option>
        {/each}
      </select>
    </label>
  </nav>

  {#if activeScenario}
    {#key activeScenario.id}
      <svelte:component this={activeScenario.component} />
    {/key}
  {:else}

  <Bar primary marginBottom="0"><strong>{data.theme.name}</strong><span>Theme review</span></Bar>

  <TextLayout>
    <h1>Design system</h1>
    <p>Inspect the palette in context, and try the controls using the keyboard.</p>
  </TextLayout>

  <div class="samples">
    <Surface as="aside" tier="surface-sunken" class="panel">
      <h2>Surfaces</h2>
      <MenuList>
        <li><a href="#controls">Controls</a></li>
        <li><a href="#table">Table</a></li>
        <li><a href="#overlays">Overlays</a></li>
      </MenuList>
      <Surface class="swatch" tier="background">Background</Surface>
      <Surface class="swatch">Surface</Surface>
      <Surface class="swatch" tier="surface-raised">Raised</Surface>
      <Surface class="swatch" tier="surface-overlay">Overlay</Surface>
      <Surface class="swatch" tier="inverse">Inverse</Surface>
    </Surface>

    <div class="examples">
      <section id="controls">
        <Card>
          <h2 slot="header">Controls</h2>
          <div class="actions">
            <Button primary>Primary</Button>
            <Button secondary>Secondary</Button>
            <Button disabled>Disabled</Button>
            <Tag success>Success</Tag>
            <Tag warning>Warning</Tag>
            <Tag danger>Danger</Tag>
            <Tag info>Info</Tag>
          </div>
          <Checkbox>Show details</Checkbox>
        </Card>
      </section>
      <section id="table">
        <h2>Table and tabs</h2>
        <TabBar>
          {#each ["Overview", "Details"] as label}
            <TabItem active={tab === label} on:click={() => (tab = label)}>{label}</TabItem>
          {/each}
        </TabBar>
        {#if tab === "Overview"}
          <label>
            Filter rows
            <Input bind:value={query} />
          </label>
          <Table>
            <thead slot="thead"><tr><th scope="col">Area</th><th scope="col">Check</th><th scope="col">Status</th></tr></thead>
            <tbody slot="tbody">
              {#each visibleRows as row (row.name)}
                <tr><th scope="row">{row.name}</th><td>{row.description}</td><td>{row.status}</td></tr>
              {/each}
            </tbody>
          </Table>
        {:else}
          <p>Switch tabs to review active, hover, and keyboard focus styles.</p>
        {/if}
      </section>
      <section id="overlays">
        <h2>Overlays</h2>
        <div class="actions">
          <Button on:click={() => (showDialog = true)}>Open dialog</Button>
          <Tooltip>
            <Button>Tooltip target</Button>
            <span slot="tooltip">Tooltips use the inverse tier.</span>
          </Tooltip>
          <DropdownMenu>
            <span slot="label">Open menu</span>
            <li><button type="button">Preview</button></li>
            <li><button type="button">Archive</button></li>
          </DropdownMenu>
        </div>
        <Dialog open={showDialog} onClose={() => (showDialog = false)} dismissible>
          <h3>Dialog</h3>
          <p>Dialogs use the overlay tier.</p>
          <Button on:click={() => (showDialog = false)}>Close</Button>
        </Dialog>
      </section>
    </div>
  </div>
  {/if}
</main>

<style>
  main {
    margin-inline: auto;
    max-inline-size: 76rem;
    padding: var(--padding, 1rem);
  }
  nav, .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap, 1rem);
    margin-block-end: var(--gap, 1rem);
  }
  .samples {
    display: grid;
    grid-template-columns: minmax(12rem, 1fr) minmax(0, 3fr);
    gap: var(--gap, 1rem);
  }
  .examples {
    display: grid;
    gap: var(--gap, 1rem);
  }
  main :global(.panel), main :global(.swatch) {
    padding: var(--padding, 1rem);
  }
  main :global(.swatch) {
    border: 1px solid var(--border-color);
    margin-block-start: var(--gap, 1rem);
  }
  @media (max-width: 44rem) {
    .samples {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
