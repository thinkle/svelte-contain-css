<script lang="ts">
  import { onMount } from "svelte";
  import { Card, DropdownMenu, GridLayout, GridRow, Inline, Page, Stack, Tile, surfaceVars } from "$lib/index";
  import "$lib/vars/defaults.css";
  import ScrollProbe from "./ScrollProbe.svelte";
  let ready = false;
  onMount(() => { ready = true; });
</script>

<main data-ready={ready}>
  <ScrollProbe label="Outside Page" />
  <div style="width: 360px; max-width: 100%; container-type: inline-size">
    <Stack gap="8px" data-testid="stack" class="custom-stack" style="color: red">
      <Inline collapse data-testid="inline">
        <button type="button">First</button>
        <button type="button">Second</button>
      </Inline>
      <GridLayout tile data-testid="grid" padding="0">
        <GridRow data-testid="grid-row">Full row</GridRow>
        <Tile>First tile</Tile>
        <Tile>Second tile</Tile>
      </GridLayout>
      <Card width="230px" height="140px" data-testid="card">
        <span slot="header">Card header</span>
        {#each Array(15) as _, i}<p>Line {i}</p>{/each}
        <span slot="footer">Card footer</span>
      </Card>
      <Card width="230px" style={surfaceVars("primary", "card")} data-testid="card-role"
        --primary-bg="#243661" --primary-fg="#f2f4f8">
        <span slot="header">Semantic header</span>
        <p>Semantic body</p>
        <span slot="footer">Semantic footer</span>
      </Card>
    </Stack>
  </div>

  <div style="font-weight: 900; text-transform: uppercase; white-space: nowrap">
    <DropdownMenu typeaheadMode="filter" matchMode="word" --dropdown-menu-width="150px">
      <span slot="label">Choose fruit</span>
      <li><button type="button">Red apple</button></li>
      <li><button type="button">Green pear with a long name that can wrap in the menu</button></li>
      <li hidden><button type="button">Hidden pear</button></li>
    </DropdownMenu>
  </div>

  <Page height="300px">
    <div slot="header">Page header</div>
    {#each Array(35) as _, i}<p>Line {i}</p>{/each}
    <ScrollProbe label="Back to top" />
  </Page>
</main>
