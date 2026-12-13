<script lang="ts">
  // Fixtures for tests/primary-cascade.spec.ts: how `primary` behaves when an
  // app (or an ancestor) changes it. See docs/color-roles.md.
  import { Bar, Card, Container, Text } from "$lib";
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

<!-- The pair, set by hand, is used as given. -->
<Container style="--primary-bg: rgb(0, 0, 255); --primary-fg: rgb(255, 255, 0)">
  <Bar primary data-testid="pair-given">primary bar</Bar>
</Container>

<!-- Only -bg: -fg follows it. -->
<Container style="--primary-bg: rgb(255, 221, 0)">
  <Bar primary data-testid="pair-bg-only">primary bar</Bar>
</Container>

<!-- Only -color, set on an ancestor: the accent for everything inside. -->
<Container style="--primary-color: rgb(46, 139, 87)">
  <Bar primary data-testid="accent-bar">primary bar</Bar>
  <Container data-testid="accent-heading"><h2>Heading</h2></Container>
  <Card data-testid="accent-card">plain card</Card>
</Container>

<!-- A pin set deeper still wins over the accent above it. -->
<Container style="--primary-color: rgb(46, 139, 87)">
  <div style="--primary-bg: rgb(200, 0, 0); --primary-fg: rgb(255, 255, 255)">
    <Bar primary data-testid="accent-pinned">primary bar</Bar>
  </div>
</Container>

<!-- Controls, outside any accent. -->
<Container data-testid="default-heading"><h2>Heading</h2></Container>
<Card data-testid="default-card">plain card</Card>

<!-- Explicit bg/fg are used verbatim. -->
<Card data-testid="explicit" bg="rgb(34, 34, 51)" fg="rgb(238, 238, 238)">hand-tuned</Card>
