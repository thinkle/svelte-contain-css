<script lang="ts">
  // Fixtures for tests/primary-cascade.spec.ts: what changes when an app (or an
  // ancestor) changes a role's color. See docs/color-roles.md.
  import { Bar, Card, ColorContext, Container, Surface, Text } from "$lib";
</script>

<!-- Text tones are computed on the surface, against its own foreground. -->
<Card data-testid="tone-on-dark" bg="black" fg="white">
  <h3 style:color="var(--primary-text-fg)">Wow</h3>
  <Text primary><span class="tone">tone</span></Text>
</Card>
<Card data-testid="tone-on-light" bg="white" fg="black">
  <h3 style:color="var(--primary-text-fg)">Wow</h3>
</Card>
<div style="--primary-color: rgb(46, 139, 87)">
  <Card data-testid="tone-local" bg="#223" fg="#eee">
    <h3 style:color="var(--primary-text-fg)">Wow</h3>
  </Card>
</div>

<!-- A -bg/-fg pair set by hand is used as given. -->
<Container style="--primary-bg: rgb(0, 0, 255); --primary-fg: rgb(255, 255, 0)">
  <Bar primary data-testid="pair-given">primary bar</Bar>
</Container>

<!-- A bare --primary-color below :root moves what reads it where it is used
     (text tones, heading tint) but not the fill pair, which is derived on :root. -->
<Container style="--primary-color: rgb(0, 100, 60)">
  <Bar primary data-testid="bare-bar">primary bar</Bar>
  <Container data-testid="bare-heading"><h2>Heading</h2></Container>
</Container>

<!-- ColorContext re-derives the pair for everything inside it. -->
<ColorContext primaryColor="rgb(0, 100, 60)" secondaryColor="rgb(120, 40, 140)" dangerColor="rgb(255, 235, 59)">
  <Bar primary data-testid="ctx-primary">primary bar</Bar>
  <Bar secondary data-testid="ctx-secondary">secondary bar</Bar>
  <Surface colorRole="danger" data-testid="ctx-danger">danger</Surface>
  <Container data-testid="ctx-heading"><h2>Heading</h2></Container>
  <Card data-testid="ctx-card">plain card</Card>
</ColorContext>

<!-- A pair set by hand on the ColorContext wins; -fg follows it. -->
<ColorContext primaryColor="rgb(0, 100, 60)" style="--primary-bg: rgb(255, 221, 0)">
  <Bar primary data-testid="ctx-pinned">primary bar</Bar>
</ColorContext>

<!-- A { bg, fg } pair pins exactly; without fg, it is derived from bg. -->
<ColorContext primaryColor={{ bg: "rgb(0, 0, 255)", fg: "rgb(255, 255, 0)" }} secondaryColor={{ bg: "rgb(255, 221, 0)" }}>
  <Bar primary data-testid="ctx-pair">primary bar</Bar>
  <Bar secondary data-testid="ctx-pair-derived-fg">secondary bar</Bar>
  <p style:color="var(--primary-text-fg)" data-testid="ctx-pair-tone">tone</p>
  <Text primary><span data-testid="ctx-pair-text">tone</span></Text>
</ColorContext>

<!-- The nearest ColorContext wins. -->
<ColorContext primaryColor="rgb(0, 100, 60)">
  <ColorContext primaryColor="rgb(160, 20, 20)">
    <Bar primary data-testid="ctx-inner">primary bar</Bar>
  </ColorContext>
  <Bar primary data-testid="ctx-outer">primary bar</Bar>
</ColorContext>

<!-- Controls, outside any context. -->
<Container data-testid="default-heading"><h2>Heading</h2></Container>
<Card data-testid="default-card">plain card</Card>
<Bar primary data-testid="default-bar">primary bar</Bar>
<Bar secondary data-testid="default-secondary">secondary bar</Bar>

<!-- Explicit bg/fg are used verbatim. -->
<Card data-testid="explicit" bg="rgb(34, 34, 51)" fg="rgb(238, 238, 238)">hand-tuned</Card>
