<script lang="ts">
  import "$lib/vars/defaults.css";
  import Text from "$lib/typography/Text.svelte";
  import TextLayout from "$lib/typography/TextLayout.svelte";
  import Container from "$lib/layout/Container.svelte";
  import Hero from "$lib/layout/Hero.svelte";
  import ButtonLink from "$lib/controls/ButtonLink.svelte";
  import DemoWithCode from "../../demos/DemoWithCode.svelte";
</script>

<h2 data-testid="plain">Unstyled heading outside a typography container</h2>

<div style="--heading-tint: red; --heading-tint-amount: 50%; --danger-color: red">
  <TextLayout --line-width="30rem" --text-layout-figure-margin-block="24px" id="prose">
    <h2 data-testid="outer">Reading measure</h2>
    <p data-testid="paragraph">
      Prose stays centered. <a href="#plain">Ordinary link</a>
      <ButtonLink href="#plain">Button link</ButtonLink>
    </p>
    <figure data-testid="figure">A figure uses the wide column.</figure>
    <DemoWithCode --demo-with-code-width="100%" code="<p>Example</p>">
      <p>Example</p>
    </DemoWithCode>
    <Container fg="white" bg="black" height="auto" --container-heading-tint="blue">
      <div>
        <h2 data-testid="nested">The nearest typography context wins</h2>
        <p><Text danger bold class="flag" data-testid="tone">Warning</Text></p>
      </div>
    </Container>
  </TextLayout>
</div>

<Hero
  height="auto"
  primary
  headingFg="yellow"
  --primary-bg="#203060"
  --primary-fg="white"
>
  <h2 data-testid="hero-heading">Hero heading override</h2>
  <p data-testid="hero-paragraph">The first letter follows the Hero foreground.</p>
</Hero>
