<script lang="ts">
  import Button from "$lib/controls/Button.svelte";
  import Checkbox from "$lib/controls/Checkbox.svelte";
  import Input from "$lib/controls/Input.svelte";
  import CircleButton from "$lib/controls/CircleButton.svelte";
  import Select from "$lib/controls/Select.svelte";
  import Slider from "$lib/controls/Slider.svelte";
  import Bar from "$lib/layout/Bar.svelte";
  import DataList from "$lib/layout/DataList.svelte";
  import DataListItem from "$lib/layout/DataListItem.svelte";
  import Fieldset from "$lib/layout/Fieldset.svelte";
  import Form from "$lib/layout/Form.svelte";
  import FormItem from "$lib/layout/FormItem.svelte";
  import Inline from "$lib/layout/Inline.svelte";
  import Page from "$lib/layout/Page.svelte";
  import Stack from "$lib/layout/Stack.svelte";
  import TextLayout from "$lib/typography/TextLayout.svelte";

  let showSummary = false;
  let loggedIn = true;
  let search = "reefer";
  let sortBy = "berth";
  let showAssignedOnly = true;
  let confidenceThreshold = 68;
  $: statusMessage =
    loggedIn
      ? showSummary
        ? "Manifest filters are open for inspection."
        : "All containers are lashed, logged, and behaving like responsible rectangles."
      : "Signed out. The bridge should still hold together cleanly.";

  const workItems = [
    {
      title: "Inspect reefer stack on bay 42",
      detail: "Cold chain · Temperature report updated 42 minutes ago",
      owner: "RF",
      cta: "Inspect",
    },
    {
      title: "Rebalance twist-lock notes for port rail",
      detail: "Deck crew · Spacing review completed yesterday",
      owner: "TL",
      cta: "Compare",
    },
    {
      title: "Confirm manifest names for nested cargo cards",
      detail: "Harbor ops · Needs input from the quay team",
      owner: "QC",
      cta: "Open",
    },
  ];

  function toggleState() {
    showSummary = !showSummary;
  }

  function logout() {
    loggedIn = false;
    showSummary = false;
  }
</script>

<div data-audit-target="page">
  <Page>
    <svelte:fragment slot="header">
      <Bar secondary>
        <Stack class="brand">
          <div class="eyebrow">North Atlantic Harbor Desk</div>
          <h1>Harbor Containership Console</h1>
        </Stack>

        <Inline class="header-actions">
          <Button
            primary
            data-audit-action="open-menu"
            aria-expanded={showSummary}
            on:click={toggleState}
          >
            {showSummary ? "Hide" : "Filters"}
          </Button>

          <span class="session">
            Logged in as <span class="user">{loggedIn ? "Captain Box" : "Guest"}</span>
          </span>

          <CircleButton aria-label="Log out" title="Log out" on:click={logout}>
            ×
          </CircleButton>
        </Inline>
      </Bar>
    </svelte:fragment>

    <TextLayout>
      <Stack class="hero-copy">
        <div class="kicker">Containership Operations</div>
        <h1>A bridge display for very opinionated cargo rectangles</h1>
        <p>
          The harbor team uses this console to track reefers, dry boxes, twist
          locks, and manifest oddities before the ship clears the breakwater. By
          dawn, every suspicious seal, late manifest, and chilled pallet should
          have a berth assignment, a watch officer, and a paper trail tidy enough
          to survive a salty breeze.
        </p>
        <div role="status">{statusMessage}</div>
      </Stack>

      <Form layout="above" fullWidth globalInputStyles>
        <Fieldset>
          <svelte:fragment slot="legend">
            Manifest Filters
          </svelte:fragment>

          <FormItem>
            <svelte:fragment slot="label">
              Search Cargo
            </svelte:fragment>
            <Input
              bind:value={search}
              placeholder="Search containers, bays, or crews"
            />
          </FormItem>

          <FormItem>
            <svelte:fragment slot="label">
              Sort By
            </svelte:fragment>
            <Select bind:value={sortBy} data-audit-action="open-select">
              <option value="berth">Berth Order</option>
              <option value="temperature">Temperature Risk</option>
              <option value="bay">Bay Number</option>
            </Select>
          </FormItem>

          <FormItem>
            <svelte:fragment slot="label">
              Watchlist
            </svelte:fragment>
            <Checkbox bind:checked={showAssignedOnly}>
              Only show containers on my deck watch
            </Checkbox>
          </FormItem>

          <FormItem>
            <svelte:fragment slot="label">
              Seaworthiness Threshold ({confidenceThreshold}%)
            </svelte:fragment>
            <Slider bind:value={confidenceThreshold} min={0} max={100} step={1} />
          </FormItem>
        </Fieldset>
      </Form>

      {#if showSummary}
        <div data-audit-target="menu-open">
          <Form layout="above" fullWidth>
            <Fieldset>
              <svelte:fragment slot="legend">
                Manifest Summary
              </svelte:fragment>
              <FormItem>
                <svelte:fragment slot="label">
                  Active Filters
                </svelte:fragment>
                <p>
                  Query <strong>{search}</strong>, sorted by <strong>{sortBy}</strong>,
                  watchlist only: <strong>{showAssignedOnly ? "yes" : "no"}</strong>,
                  seaworthiness: <strong>{confidenceThreshold}%</strong>. The manifest
                  clerk has underlined this in blue pencil, which is how serious
                  container people express whimsy.
                </p>
              </FormItem>
            </Fieldset>
          </Form>
        </div>
      {/if}

      <DataList>
        {#each workItems as item}
          <DataListItem>
            <svelte:fragment slot="start">
              <span>{item.owner}</span>
            </svelte:fragment>
            <h3>{item.title}</h3>
            <p>{item.detail}</p>
            <svelte:fragment slot="end">
              <Button>{item.cta}</Button>
            </svelte:fragment>
          </DataListItem>
        {/each}
      </DataList>
    </TextLayout>
  </Page>
</div>
