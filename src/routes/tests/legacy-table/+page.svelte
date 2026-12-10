<script lang="ts">
  import Table from "$lib/layout/Table.svelte";
  import "$lib/vars/defaults.css";

  let swapped = false;
  let extraCount = 0;
  let frozen = 1;
  let reorderWidth = 600;

  $: columns = swapped
    ? ["Grade", "A substantially wider advisor heading"]
    : ["A substantially wider advisor heading", "Grade"];
  $: extraColumns = Array.from({ length: extraCount }, (_, i) => `Field ${i + 1}`);
  const roster = Array.from({ length: 40 }, (_, i) => `Student ${i + 1}`);
</script>

<button on:click={() => (swapped = !swapped)}>Swap columns</button>
<button on:click={() => (reorderWidth = 460)}>Narrow table</button>
<div data-testid="reorder" class="narrow" style:width={`${reorderWidth}px`}>
  <Table sticky>
    <thead slot="thead">
      <tr>
        {#each columns as label}<th><button type="button">{label}</button></th>{/each}
      </tr>
    </thead>
    <tbody slot="tbody">
      <tr>{#each columns as label}<td>{label}</td>{/each}</tr>
    </tbody>
  </Table>
</div>

<button on:click={() => (extraCount += 20)}>Add columns</button>
<button on:click={() => (extraCount = 0)}>Remove extra columns</button>
<button on:click={() => (frozen = frozen ? 0 : 1)}>Toggle freezing</button>
<section data-testid="panel" class="panel">
  <button type="button">Export roster</button>
  <Table sticky stickyColumns={frozen}>
    <thead slot="thead">
      <tr>
        <th>Student</th>
        <th>Grade</th>
        {#each extraColumns as label}<th>{label}</th>{/each}
        <th>Advisor</th>
      </tr>
    </thead>
    <tbody slot="tbody">
      {#each roster as student}
        <tr>
          <th scope="row">{student}</th>
          <td>12</td>
          {#each extraColumns as _, i}<td>{i + 1}</td>{/each}
          <td>Office</td>
        </tr>
      {/each}
    </tbody>
  </Table>
</section>

<style>
  .narrow {
    --table-width: 100%;
    max-width: 100%;
    margin-block: 1rem;
  }
  .panel {
    box-sizing: border-box;
    width: min(100%, 760px);
    height: 420px;
    overflow: auto;
    padding-inline: 1rem;
    border: 1px solid;
  }
</style>
