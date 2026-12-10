<script lang="ts">
  import Container from "$lib/layout/Container.svelte";
  import Hero from "$lib/layout/Hero.svelte";
  import Text from "$lib/typography/Text.svelte";
  import TextLayout from "$lib/typography/TextLayout.svelte";
  import editorial from "$lib/vars/editorial-headings.css?raw";
  import expressive from "$lib/vars/expressive-headings.css?raw";
  import restrained from "$lib/vars/restrained-headings.css?raw";
  import solid from "$lib/vars/solid-headings.css?raw";
  import DemoWithCode from "./DemoWithCode.svelte";

  const presets = {
    Default: "",
    Restrained: restrained,
    Editorial: editorial,
    Expressive: expressive,
    Solid: solid,
  };
  let preset: keyof typeof presets = "Default";
  let amount = 50;

  // These presets consist of a single :root block. Apply its variables to
  // the specimen so changing a preset leaves the rest of the page alone.
  $: specimenStyles = presets[preset].match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
</script>

<DemoWithCode code={`<TextLayout>
  <h1>Harbor report <Text muted>No. 14</Text></h1>
  <p>North channel <Text success>reopened</Text>.</p>
  <figure>…</figure>
</TextLayout>`}>
  <h3 slot="header">Heading presets and text accents</h3>
  <div slot="inputArea" class="controls">
    <label>
      Heading preset
      <select bind:value={preset}>
        {#each Object.keys(presets) as name}
          <option value={name}>{name}</option>
        {/each}
      </select>
    </label>
    <label>
      Accent strength <input type="range" min="0" max="100" bind:value={amount} /> {amount}%
    </label>
  </div>
  <div class="specimen" style={specimenStyles}>
    <TextLayout --line-width="30rem">
      <h1>Harbor report <Text muted>No. 14</Text></h1>
      <p>
        The north channel <Text success bold>reopened</Text> this morning.
        <Text color="#bc062e" amount={`${amount}%`}>The east pier remains closed.</Text>
      </p>
      <figure>
        <Hero primary height="auto">
          <h2>Tides this week</h2>
          <p>Spring tides peak Thursday. Expect <Text info>4.1 m</Text> at the quay.</p>
        </Hero>
        <figcaption>Figures and banners can use the full column while prose keeps its reading width.</figcaption>
      </figure>
      <Container bg="#19252f" fg="#f2f4f6" height="auto" padding="1rem">
        <h3>Pilot boats</h3>
        <p>Two crews on rotation. <Text success>All certified.</Text></p>
      </Container>
    </TextLayout>
  </div>
</DemoWithCode>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .specimen {
    @include background-family-vars;
  }

  .controls,
  .controls label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .controls {
    gap: 1rem;
  }

  figcaption {
    margin-block-start: 0.5rem;
    font-size: var(--font-size-small);
  }
</style>
