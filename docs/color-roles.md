# Color roles: `primary` and friends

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

## How case 2 and 3 work (and the one catch)

A custom property is resolved where it is declared and descendants inherit the
*result*. `--primary-bg: var(--primary-color)` on `:root` is therefore indigo
everywhere, whatever `--primary-color` becomes lower down. Contain fixes this
where the change is made: an element whose **inline style** sets
`--primary-color` or `--primary-bg` re-derives the pair (`-bg` from `-color`,
`-fg` from `-bg`) for itself and its children. An inline pin on that element
beats the re-derived value. The same holds for `secondary`; for `info`,
`success`, `warning` and `danger`, `--X-color` sets `--X-bg`, and `-fg` stays
what the theme chose.

**The catch:** this triggers on the inline `style` attribute, which is what
`style="..."`, `style:--x`, and Contain's style props produce. If you set
`--primary-color` from a stylesheet rule, restate the derivation in that rule:

```css
.brand {
  --primary-color: seagreen;
  --primary-bg: var(--primary-color);
  /* --primary-fg: copy the oklch(from var(--primary-bg) ...) line from vars/colors.css */
}
```

Easiest: put the variable on a wrapper element's `style`, and keep the
stylesheet for themes (`:root`), where the root rules already apply.
