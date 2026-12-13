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

### 3. Recolor a region: `<ColorContext>`

```svelte
<ColorContext primaryColor="seagreen" secondaryColor="#c6093b">
  <Bar primary>…</Bar>                       <!-- seagreen bar, readable text -->
  <h2>Headings lean toward seagreen</h2>
  <p><Text primary>and so does this</Text></p>
  <Card>…</Card>                             <!-- the neutral palette is NOT retinted -->
</ColorContext>
```

`ColorContext` draws nothing (`display: contents`). It re-derives, for
everything inside, what the theme derives once on `:root`: for each role you
give it, the fill pair (`-bg`, and a `-fg` chosen for contrast), the text tone
(`--primary-text-fg`, what `<Text primary>` reads) and, through
`--primary-color`, the heading tint. It takes `primaryColor`,
`secondaryColor`, `infoColor`, `successColor`, `warningColor` and
`dangerColor`. It does **not** retint the neutral palette (surfaces, borders);
that is the root-level seed from case 1.

Give a color to derive the pair, or a pair to pin it exactly:

```svelte
<ColorContext primaryColor={{ bg: "#0033a0", fg: "#ffd100" }}>   <!-- used as given -->
<ColorContext primaryColor={{ bg: "#ffdd00" }}>                  <!-- fg derived from bg -->
```

A `--primary-bg` / `--primary-fg` in the `style` you pass to it wins over the
derived value, and `-fg` follows it. The nearest `ColorContext` wins, so they
nest. Not using Svelte? It is a `div` with these declarations; the recipe is
the same in plain CSS:

```css
.brand {
  --primary-color: #0033a0;
  --primary-bg: var(--primary-color);
  --primary-fg: oklch(from var(--primary-bg) …);  /* colorContextVars() has the full expression */
}
```

#### Why a bare `--primary-color` is not enough

`--primary-bg` and `--primary-fg` are derived from `--primary-color` once, on
`:root`, and everything below inherits the result. So a `--primary-color` set
on an ancestor (from a stylesheet, a style prop, `style:--x`: all alike) moves
what reads it where it is used (text tones and the heading tint) but **not**
the fill pair. `ColorContext` is the place that says "re-derive here". The
same goes for a lone `--primary-bg`: the `-fg` stays what `:root` derived, so
pin the pair together, or use `ColorContext`.

A pin set deeper still wins:

```svelte
<ColorContext primaryColor="seagreen">
  <div style="--primary-bg: crimson; --primary-fg: white"> <Bar primary>…</Bar> </div>  <!-- crimson -->
</ColorContext>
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
