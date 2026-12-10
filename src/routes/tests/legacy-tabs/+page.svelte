<script lang="ts">
  import { CircleButton, MiniButton, TabBar, TabItem } from "$lib/index";
  import "$lib/vars/defaults.css";
  import underlinePreset from "$lib/vars/underlined-tabs.css?url";

  const labels = ["Overview", "A detailed comparison", "Latest activity", "Settings"];
  let tabs = [...labels];
  let active = labels[0];
  let generated = { label: "First", value: "first" } as string | { label: string; value: string };
  let tabsWrap = false;
  let closed: string[] = [];
  let changed = "";
  let submitted = false;

  function close(tab: string) {
    closed = [...closed, tab];
    tabs = tabs.filter((entry) => entry !== tab);
    if (active === tab) active = tabs[0] ?? "";
  }
</script>

<svelte:head><link rel="stylesheet" href={underlinePreset} /></svelte:head>

<label><input type="checkbox" bind:checked={tabsWrap} /> Wrap tabs</label>
<div class="local-surface">
  <TabBar wrap={tabsWrap} data-testid="scrolling-tabs">
    {#each tabs as tab (tab)}
      <TabItem
        active={tab === active}
        on:click={() => (active = tab)}
        onclose={() => close(tab)}
        closeLabel={"Close " + tab}
        on:keydown={(event) => {
          if (tab === "Overview" && event.key === "Delete") event.preventDefault();
        }}
      >
        {tab}
      </TabItem>
    {/each}
    <button type="button" slot="actions" on:click={() => (tabs = [...labels])}>Restore</button>
  </TabBar>
  <p>Active: {active}</p>
  <p>Closed: {closed.join(", ")}</p>
</div>

<TabBar
  items={[{ label: "First", value: "first" }, { label: "Second", value: "second" }]}
  bind:active={generated}
  on:change={(event) => (changed = event.detail.value)}
/>
<p>Changed: {changed}</p>

<form on:submit|preventDefault={() => (submitted = true)}>
  <CircleButton primary aria-label="Legacy circle size">+</CircleButton>
  <CircleButton size="40px" aria-label="New circle size">+</CircleButton>
  <MiniButton aria-label="Mini button">+</MiniButton>
</form>
<p>Submitted: {submitted}</p>

<style>
  .local-surface {
    background-color: rgb(24, 44, 64);
    color: white;
    --current-bg: rgb(24, 44, 64);
    --current-fg: white;
    box-sizing: border-box;
    width: min(360px, 100%);
  }
  form {
    --primary-bg: rgb(18, 42, 72);
    --mini-button-bg: rgb(48, 62, 96);
    --mini-button-size: 32px;
    --mini-button-radius: 8px;
  }
</style>
