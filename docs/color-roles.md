# Color roles: `primary` and friends

> **Status: draft.** Cases 1, 2 (pair) and 4, and the text-tone rules, describe behavior that works and is tested. The `-bg`-only pin in case 2 and the local accent in case 3 are the *target* behavior and are not implemented yet; their tests currently fail. See the PR discussion.

A role (`primary`, `secondary`, `info`, `success`, `warning`, `danger`) is used
two ways, and Contain gives each its own tool:

| You want | Use | Why |
| --- | --- | --- |
| A **filled** thing (button, bar, tag) in the role | `<Button primary>`, `<Bar primary>`, `<Tag primary>` | Reads the role's `-bg` / `-fg` **pair**, chosen together |
| **Text** in the role's color | `<Text primary>` or `style:color="var(--primary-text-fg)"` | Mixed against the surface the text sits on, so it reads on any background |
| A fill color for your own element | `background: var(--primary-bg)` | Fine for a fill. Don't use it as a text color |

`color: var(--primary-bg)` is the anti-pattern: `--primary-bg` is a background
that has no relationship to the surface your text is on. Use the text tone.

## Text in a role: one rule, any surface

`--primary-text-fg` is computed on every surface (Card, Container, Bar, ...) as a
50% mix of the surface's own foreground toward the primary color. The same
markup is readable on a dark card and a light one:

```svelte
<Card bg="black" fg="white">  <h3 style:color="var(--primary-text-fg)">Wow</h3> </Card> <!-- light indigo -->
<Card bg="white" fg="black">  <h3 style:color="var(--primary-text-fg)">Wow</h3> </Card> <!-- dark indigo  -->
```

So a `BrandHeader` that is just `<h1 style:color="var(--primary-text-fg)">`
can go anywhere and fit the surface it lands on. `<Text primary>` is the same
color. The mix reads `--primary-color` where it is used, so it follows a
`--primary-color` set on any ancestor.

## Changing a role: four cases

### 1. Theme level: set the color, everything follows

```css
/* theme.css */
:root { --primary-color: #0d6efd; }
```
```svelte
<Container>
  <Bar primary>…</Bar>        <!-- blue bar, readable text -->
  <Card>…</Card>              <!-- surfaces, borders, focus ring are tinted from it too -->
</Container>
```

On `:root`, `--primary-color` is the seed for the whole palette
(`--neutral-tint`, `--bg`, `--fg`, borders, the focus ring, ...). `-bg` and
`-fg` follow it.

### 2. A pair, set by hand: used as given

```svelte
<Container style="--primary-bg: blue; --primary-fg: white">
  <Bar primary>…</Bar>        <!-- exactly blue on white -->
</Container>
```

Set only `-bg` and `-fg` is derived from it, for readable contrast:

```svelte
<Container style="--primary-bg: gold">
  <Bar primary>…</Bar>        <!-- gold, with dark text -->
</Container>
```

### 3. Local accent: `--primary-color` on any ancestor

```svelte
<Container style="--primary-color: seagreen">
  <Bar primary>…</Bar>                       <!-- seagreen bar, readable text -->
  <h2>Headings lean toward seagreen</h2>
  <h3><Text primary>so does this</Text></h3>
  <Card>…</Card>                             <!-- the neutral palette is NOT retinted -->
</Container>
```

A local `--primary-color` is an **accent**: it recolors the role (fill pair,
text tone, heading tint) inside it. It does not retint backgrounds and
borders; that is the root-level seed from case 1.

A pin set deeper still wins:

```svelte
<Container style="--primary-color: seagreen">
  <div style="--primary-bg: crimson; --primary-fg: white"> <Bar primary>…</Bar> </div>  <!-- crimson -->
</Container>
```

### 4. Explicit `bg` / `fg`: used verbatim

```svelte
<Card bg="#223" fg="#eee">
  <h2>Surface and text are exactly these colors.</h2>
  <Text primary>Tones inside still mix 50% from #eee toward primary.</Text>
</Card>
```

Nothing is mixed into the surface itself, and the theme doesn't touch it. Only
the tones *inside* it (Text, tinted headings, links) mix, from your `fg`.
To make a heading plain, set `--heading-tint-scale: 0`.
