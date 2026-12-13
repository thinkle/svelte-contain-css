<script lang="ts">
  import Card from "$lib/Card.svelte";
  import Bar from "$lib/layout/Bar.svelte";
  import ColorContext from "$lib/layout/ColorContext.svelte";
  import Container from "$lib/layout/Container.svelte";
  import Inline from "$lib/layout/Inline.svelte";
  import Stack from "$lib/layout/Stack.svelte";
  import Button from "$lib/controls/Button.svelte";
  import Tag from "$lib/misc/Tag.svelte";
  import Text from "$lib/typography/Text.svelte";
  import TextLayout from "$lib/typography/TextLayout.svelte";
  import DemoWithCode from "./DemoWithCode.svelte";

  let primary = $state("#0033a0");
  let secondary = $state("#c6093b");

  let pinBg = $state("#ffd100");
  let pinFg = $state("#1a1a1a");
  let pinFgOn = $state(false);

  // The situation: data that arrives at runtime, one color per course.
  let courses = $state([
    { name: "AP Seminar", room: "204", color: "#7b1fa2" },
    { name: "Intro to CS", room: "118", color: "#00796b" },
    { name: "Creative Writing", room: "Library", color: "#e65100" },
  ]);
</script>

<Container>
  <TextLayout>
    <h2>ColorContext</h2>
    <p>
      The theme works out each role's colors once, on <code>:root</code>:
      <code>--primary-color</code> becomes a fill (<code>--primary-bg</code>),
      a readable text color on it (<code>--primary-fg</code>), a text tone and
      a heading tint. Everything below inherits those results, so a
      <code>--primary-color</code> set on an ancestor moves the text tone and
      the heading tint (they read it where they are used) but not the fills.
      <code>ColorContext</code> is the place that says "work these out again,
      here". It draws nothing (<code>display: contents</code>) and recolors
      everything inside it.
    </p>
  </TextLayout>

  <DemoWithCode
    code={`<ColorContext primaryColor="${primary}" secondaryColor="${secondary}">
  <Bar primary>Primary bar</Bar>
  <Inline gap="8px">
    <Button primary>Primary</Button>
    <Button secondary>Secondary</Button>
    <Tag primary>tag</Tag>
  </Inline>
  <h4>A heading leans toward primary</h4>
  <p>Text in <Text primary>primary</Text> or <Text secondary>secondary</Text>.</p>
  <Card>The card's background is not retinted.</Card>
</ColorContext>`}
  >
    {#snippet heading()}
      <h3>Give it a color</h3>
    {/snippet}
    {#snippet blurb()}
      <p>
        A color derives the pair: the fill, a foreground chosen for contrast,
        the text tone and the heading tint. Surfaces and borders keep the
        theme's neutrals; a region's <em>accent</em> changes, not its ground.
      </p>
    {/snippet}
    {#snippet inputArea()}
      <label>Primary <input type="color" bind:value={primary} /></label>
      <label>Secondary <input type="color" bind:value={secondary} /></label>
    {/snippet}
    <ColorContext primaryColor={primary} secondaryColor={secondary}>
      <Stack>
        <Bar primary>Primary bar</Bar>
        <Inline gap="8px">
          <Button primary>Primary</Button>
          <Button secondary>Secondary</Button>
          <Tag primary>tag</Tag>
        </Inline>
        <h4>A heading leans toward primary</h4>
        <p>
          Text in <Text primary>primary</Text> or
          <Text secondary>secondary</Text>.
        </p>
        <Card>The card's background is not retinted.</Card>
      </Stack>
    </ColorContext>
  </DemoWithCode>

  <DemoWithCode
    code={pinFgOn
      ? `<ColorContext primaryColor={{ bg: "${pinBg}", fg: "${pinFg}" }}>
  <Bar primary>Pinned pair</Bar>
</ColorContext>`
      : `<ColorContext primaryColor={{ bg: "${pinBg}" }}>
  <Bar primary>fg derived from bg</Bar>
</ColorContext>`}
  >
    {#snippet heading()}
      <h3>Or pin a pair</h3>
    {/snippet}
    {#snippet blurb()}
      <p>
        A designer's hand-tuned pairing goes in as <code>{`{ bg, fg }`}</code>
        and is used exactly as given. Leave <code>fg</code> out and it is
        derived from <code>bg</code>. (A pair this fixed could just as well
        live in a stylesheet; see "When you don't need it" below.)
      </p>
    {/snippet}
    {#snippet inputArea()}
      <label>bg <input type="color" bind:value={pinBg} /></label>
      <label>
        <input type="checkbox" bind:checked={pinFgOn} /> pin fg
        <input type="color" bind:value={pinFg} disabled={!pinFgOn} />
      </label>
    {/snippet}
    <ColorContext
      primaryColor={pinFgOn ? { bg: pinBg, fg: pinFg } : { bg: pinBg }}
    >
      <Bar primary>{pinFgOn ? "Pinned pair" : "fg derived from bg"}</Bar>
    </ColorContext>
  </DemoWithCode>

  <TextLayout>
    <h3>A situation: colors that arrive with the data</h3>
    <p>
      The honest test of a component like this is whether you can find a job
      for it that a stylesheet can't do. Here is one: each of a teacher's
      courses has a color, chosen by the user and stored with the course, the
      way a calendar gives each calendar its own color. The colors are not
      known when the CSS is written, and the buttons, tags and headings in each
      course's card should all follow it, with text that stays readable
      whichever color someone picks.
    </p>
  </TextLayout>

  <DemoWithCode
    code={`{#each courses as course}
  <ColorContext primaryColor={course.color}>
    <Card>
      {#snippet header()}<h4>{course.name}</h4>{/snippet}
      <Inline gap="8px" align="center">
        <Tag primary>Room {course.room}</Tag>
        <Button primary>Open gradebook</Button>
      </Inline>
    </Card>
  </ColorContext>
{/each}`}
  >
    {#snippet heading()}
      <h3>One color per course</h3>
    {/snippet}
    {#snippet blurb()}
      <p>
        Change a color and watch the whole card follow it. Try a very light
        one: the button text flips to dark on its own.
      </p>
    {/snippet}
    {#snippet inputArea()}
      {#each courses as course}
        <label>{course.name} <input type="color" bind:value={course.color} /></label>
      {/each}
    {/snippet}
    <Inline gap="12px" wrap="wrap">
      {#each courses as course}
        <ColorContext primaryColor={course.color}>
          <Card width="14rem">
            {#snippet header()}<h4>{course.name}</h4>{/snippet}
            <Stack>
              <Text primary>Next class: Monday</Text>
              <Inline gap="8px" align="center">
                <Tag primary>Room {course.room}</Tag>
                <Button primary>Open gradebook</Button>
              </Inline>
            </Stack>
          </Card>
        </ColorContext>
      {/each}
    </Inline>
  </DemoWithCode>

  <TextLayout>
    <h3>When you don't need it</h3>
    <p>
      <strong>One brand color for the whole app.</strong> Set
      <code>--primary-color</code> on <code>:root</code> (or pick a theme). The
      theme derives everything, including the neutral palette, and
      <code>ColorContext</code> adds nothing.
    </p>
    <p>
      <strong>A fixed, hand-tuned pair for a part of the page.</strong> Write
      the pair in a stylesheet: <code>--primary-bg</code> and
      <code>--primary-fg</code> together, on any element. A stylesheet class
      does that without a component.
    </p>
    <p>
      <strong>A region that is simply a role.</strong> A danger zone in a
      settings page is <code>&lt;Surface colorRole="danger"&gt;</code>, or
      <code>&lt;Button danger&gt;</code>. The theme already has that color.
    </p>
    <p>
      <code>ColorContext</code> earns its place when the color is
      <em>data</em>: a user's choice, a customer's brand in a white-label or
      embedded widget, a color generated per category. In those cases the
      value only exists at runtime, and what you want from it (a readable
      foreground, a matching text tone and heading tint) is the part that is
      tedious to write by hand.
    </p>
    <h3>What it does not do</h3>
    <p>
      It does not retint the neutral palette (backgrounds, borders): that
      comes from the theme's seed on <code>:root</code>. And it is not how you
      change one component: for that, set the component's own variables (a
      Button's <code>--button-bg</code>).
    </p>
  </TextLayout>
</Container>
