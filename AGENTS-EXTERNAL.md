# Agent Instructions for Using Contain CSS Svelte

This document provides guidance for AI agents helping developers **consume and use** the Contain CSS Svelte component library. For internal development of the library itself, see [AGENTS-INTERNAL.md](https://github.com/thinkle/svelte-contain-css/blob/svelte5/AGENTS-INTERNAL.md).

## Overview

Contain CSS is a Svelte 5 component library built on three core principles:

1. **CSS Variables for Everything** - Style any aspect of components through cascading CSS custom properties
2. **Container Queries** - Components respond to their container size, not viewport
3. **Native HTML Elements and Modern APIs** - Uses semantic HTML (`<dialog>`, `<details>`, `popover`) for accessibility, uses simplified modern APIs like color-mix etc.

---

## What a good Contain app looks like

**The ideal Contain project contains almost no custom styling.** You pick the right
component, write plain semantic HTML inside it, and if something doesn't look right
you _change the theme_ rather than patching the markup.

The whole point of the library is that a `<Button>` already knows what a button
looks like in this app. If you find yourself giving every element its own colors,
padding and radius, you have thrown away the design system and reinvented utility
CSS by hand.

```svelte
<!-- ✅ This is the goal: structure + semantics, no styling -->
<Container>
  <TextLayout>
    <h2>Weekly report</h2>
    <p>Attendance improved in three of five sections.</p>
  </TextLayout>
  <Bar>
    <h3>Sections</h3>
    <Button primary>Add section</Button>
  </Bar>
  <Table>...</Table>
</Container>
```

The escalation ladder, in order. Stop at the first rung that works:

1. **Use the right component and plain HTML.** No props at all.
2. **Use a semantic prop** — `primary`, `danger`, `success`, `muted`.
3. **Set a CSS variable on the nearest sensible ancestor** — one declaration that
   themes everything beneath it.
4. **Set a variable in your app's theme/CSS file** if the change should be app-wide.
   This is the _preferred_ fix for anything you'd otherwise repeat.
5. **A style prop on one component** — genuinely one-off adjustments only.

If you reach step 5 more than occasionally, the theme is wrong. Fix the theme.

### Anti-patterns

```svelte
<!-- ❌ Utility-CSS-by-hand: every element individually dressed.
     This is what the library exists to prevent. -->
<Container bg="#f5f5f5" fg="#222" padding="2rem" maxWidth="1200px">
  <Card bg="white" padding="1rem" --card-border-radius="8px">
    <h2 style="font-size: 1.25rem; margin-bottom: 0.5rem">Title</h2>
    <Button bg="#0066cc" fg="white" padding="0.5rem 1rem">Save</Button>
  </Card>
</Container>

<!-- ✅ Same UI, themed instead of decorated -->
<Container>
  <Card>
    <h2>Title</h2>
    <Button primary>Save</Button>
  </Card>
</Container>
```

```svelte
<!-- ❌ Repeating the same override on siblings -->
<Button --button-bg="purple" --button-fg="white">One</Button>
<Button --button-bg="purple" --button-fg="white">Two</Button>

<!-- ✅ Declare it once, above -->
<Container --primary-bg="purple" --primary-fg="white">
  <Button primary>One</Button>
  <Button primary>Two</Button>
</Container>
```

Other things to avoid:

- `style="background: …; color: …"` directly on a Contain component. The rendered
  color diverges from the variables used for hover, focus and derived text.
- Reaching for `<Stack>`/`<Inline>` to lay out prose. See
  [Text is HTML's job](#text-is-htmls-job).
- Setting `--bg` and expecting it to win everywhere. See
  [Understand the cascade](#understand-the-cascade-before-overriding-it).

---

## Installation

```bash
npm install contain-css-svelte
```

The installed package includes this guide. See the
[ESLint setup in the README](README.md#consumer-guide-and-eslint) to enable
the optional Contain rules for an app.

### Import CSS Variables (Required)

Add to your app's root layout or entry point:

```svelte
<!-- +layout.svelte or App.svelte -->
<script>
  import "contain-css-svelte/vars/defaults.css";
</script>
```

Or import in your CSS:

```css
@import "contain-css-svelte/vars/defaults.css";
```

---

## Using Components

### Basic Import Pattern

```svelte
<script>
  import { Button, Container, FormItem, Input, Dialog } from "contain-css-svelte";
</script>
```

### Available Components

**Controls:**

- `Button`, `ButtonLink`, `CircleButton` - Buttons and link-styled buttons
  - `CircleButton` is an icon button: one glyph, sized as a circle. Text does
    not fit in it — use `Button` for anything with a label, however short.
  - Its variables are `--circle-button-bg`, `--circle-button-size`,
    `--circle-button-radius` and friends. The older `--mini-button-*` spelling
    resolves behind each of them, so an app that sets no theme keeps working —
    but every bundled theme defines the new name at `:root`, and `var()` only
    reaches its fallback when a name is undefined anywhere. **If you load a
    theme and override `--mini-button-*`, rename it to `--circle-button-*`.**
- `MiniButton` - Backwards-compatible alias for `CircleButton`. Deprecated: it
  was renamed precisely because the old name invited putting text in a circle.
- `Input`, `Select`, `Option` - Form inputs
- `Checkbox`, `RadioButton`, `Toggle` - Selection controls
- `Slider` - Range input
- `TabItem` - Tab navigation items

**Layout — structural surfaces (see [Choosing a layout component](#choosing-a-layout-component)):**

- `Page` - Full-viewport app shell with header/sidebar/footer regions
- `Container` - Centered, max-width content region (a "section" of a page)
- `Card` - A notecard: a small, deliberately width-capped surface
- `Bar` - Full-width horizontal bar for a section's title/actions
- `Sidebar`, `SplitPane` - App-shell furniture
- `Hero` - Hero section with animations
- `Surface` - Colors only: paints a tier or role and tells everything inside
  about it, with no padding, border, margin, overflow or containment (see
  [A plain element that paints must declare it](#a-plain-element-that-paints-must-declare-it))

**Layout — generic flex helpers:**

- `Inline`, `Stack` - Flex row / column for grouping pieces of UI (not for text: headings and paragraphs already flow)
- `Row`, `Column`, `Columns` - Older flexbox helpers
- `GridLayout` - CSS Grid wrapper
- `RowContainer`, `ColumnContainer` - Specialized sized lanes/rails for predictable tile regions

**Layout — content structures:**

- `TextLayout` - Typography container for prose; **prose at a reading measure, figures in a wider column**
- `Form`, `FormItem`, `FormProvider`, `Fieldset` - Form layout
- `Table` - Styled tables
- `DataList`, `DataListItem` - Rich feed/list rows with start/content/end regions
- `Tile` - Card-like tiles
- `MenuList` - Vertical menu list
- `TabBar` - Tab strip
- `Accordion` - Collapsible sections (uses `<details>`)
- `ResponsiveText` - Container-query responsive text sizing

**Overlays:**

- `Dialog` - Modal/non-modal dialog (uses `<dialog>`)
- `Tooltip` - Tooltips (uses `popover`)
- `DropdownMenu` - Dropdown menus

**Misc:**

- `Code` - Syntax-highlighted code blocks
- `Progress` - Progress bar
- `Tag` - Label/tag pills
- `Text` - Inline text tones on the current surface (see [Coloring text](#coloring-text-with-text))

---

## Choosing a layout component

Most confusion with Contain is picking the wrong box. These components are not
interchangeable: each has an opinion about width, borders and spacing.

| Component          | What it is                                                    | Use it for                                        |
| ------------------ | ------------------------------------------------------------- | ------------------------------------------------- |
| `Page`             | Full-viewport app shell (100vh, own scrolling content region) | The outermost frame, once per route               |
| `Container`        | Centered content region, max-width ~900px, its own surface    | A section of a page                               |
| `Card`             | A notecard — **width-capped at ~420px by default**            | One discrete item: a record, a summary, a note    |
| `Bar`              | Full-width bar, border above/below, `space-between`           | A section header with a title and actions         |
| `Inline` / `Stack` | Bare flex row / column with a gap. No surface, no border.     | Arranging UI pieces: a toolbar, a sidebar's top and bottom |
| `TextLayout`       | Prose at a reading measure; figures get a wider column        | Article-length prose (other surfaces typeset too) |

### Page

`Page` is the app shell. It is `100vh`, establishes a size container, and gives you
`header`, `sidebar` and `footer` snippet regions around a scrolling content area.
Use one per route — don't nest Pages, and don't reach for it as a generic wrapper.

```svelte
<Page>
  {#snippet header()}
    <Bar><h1>Attendance</h1></Bar>
  {/snippet}
  {#snippet sidebar()}
    <Sidebar>...</Sidebar>
  {/snippet}

  <Container>...</Container>
</Page>
```

**The window does not scroll; the content area does.** Anything that scrolls
"the page" — resetting to the top after client-side navigation (SvelteKit only
resets the window), a back-to-top button, scrolling a section into view below
a sticky bar — needs that element. Ask for it with `getPageScroller()` rather
than selecting `.page .content`:

```svelte
<script lang="ts">
  import { getPageScroller } from "contain-css-svelte";
  const scroller = getPageScroller(); // call during init, inside a Page
</script>

<Button onclick={() => scroller()?.scrollTo({ top: 0 })}>Back to top</Button>
```

It returns a getter, not the element: the element doesn't exist until `Page`
has mounted. The getter is reactive, and returns `null` outside a `Page` (the
window scrolls there) — handle both.

`Sidebar` normally widens as it opens, reflowing the page content beside it.
Pass `overlay` to make the panel float *above* the content at every width
instead — nothing reflows:

```svelte
<Sidebar overlay>...</Sidebar>
```

An overlay sidebar also swaps the grab-bar rail for the compact layout's
affordance — a button that opens a sheet — and starts shut. A rail floating on
top of your content is an odd thing to ask someone to grab, and a panel that
starts open over the content is worse.

Its open/closed state is a bindable `open` prop, so you can drive it from
your own button and still let the built-in toggle work:

```svelte
<script>
  let navOpen = $state(undefined); // undefined = the sidebar's own default
</script>

<Button onclick={() => (navOpen = !(navOpen ?? true))}>Menu</Button>
<Sidebar overlay bind:open={navOpen}>...</Sidebar>
```

Left `undefined`, `open` keeps each layout's default: a rail starts open, a
sheet (compact, or any `overlay` sidebar) starts closed. Once it holds a
boolean, that boolean applies in both layouts.

New CSS variables for overlay mode: `--sidebar-overlay-box-shadow` (falls back
to `--overlay-box-shadow`) and `--sidebar-overlay-z-index` (default `3`).

Beside something much taller than the viewport -- a long table -- add
`sticky`. Without it an open sheet is as tall as its row, so its top scrolls
away and anything at its foot lands off the bottom of the page. With it the
sheet and its button stick near the viewport top and the sheet stops growing,
scrolling its own content instead:

```svelte
<div style="display: flex; container-type: inline-size;">
  <main>...fifty-row table...</main>
  <Sidebar right overlay sticky bind:open --sidebar-sheet-reserve="9rem">
    ...
  </Sidebar>
</div>
```

- `--sidebar-sheet-top` (default `var(--padding)`): where the top edge rests.
- `--sidebar-sheet-reserve` (default twice the top): height budget for
  everything that is not the sheet. Set it to the chrome above the row when
  that is taller, or the unstuck sheet runs off the bottom of the viewport by
  that much before you scroll.
- `--sidebar-sheet-max-height` replaces the whole `calc(100dvh - reserve)`.

The sheet is a flex column: a child with `min-height: 0` and its own
`overflow-y: auto` middle keeps its header and footer in view while only the
middle scrolls. `sticky` applies wherever the sheet does (any `overlay`
sidebar, and the compact layout); the wide rail ignores it. Like any
`position: sticky`, every ancestor up to the scrolling one must leave
`overflow` alone -- so not inside `SidebarContainer`'s content column or a
`Container`.

The sheet sits at `--sidebar-overlay-z-index` (default `3`), above a sticky
`Table` head (`2`).

The sheet's toggle is a **tab** by default: the corners on the side it attaches
to are square, so it reads as fastened to that edge -- right when the sidebar
sits against the page edge. Beside a table, or anywhere inside page padding, a
half-flat tab floats and looks broken; use `sheetButton="button"` for a toggle
rounded all round:

```svelte
<Sidebar right overlay sticky sheetButton="button" bind:open>...</Sidebar>
```

Per-state control is by variable: `--sidebar-sheet-expand-edge-radius` (the
shut button) and `--sidebar-sheet-collapse-edge-radius` (the open one), both
falling back to `--sidebar-sheet-edge-radius` (default `0`).

The rail and the sheet button carry different glyphs, because they are
different affordances — the rail slides a panel out of the edge it sits on
(`›`/`‹`), the sheet is conjured by a floating button (`☰`/`✕`). Set them
independently with `--grab-bar-expand`/`--grab-bar-collapse` and
`--sidebar-sheet-expand`/`--sidebar-sheet-collapse`; both fall through to
`--sidebar-expand`/`--sidebar-collapse` to change everything at once. Each has
an `-image` twin taking a `url()`.

#### SidebarContainer

`Sidebar` does **not** require `Page`. It needs three things from its host,
and `Page` is only one way to get them:

1. `container-type` — without it neither responsive branch matches and you get
   the rail *and* the sheet button at once
2. a height — a collapsed sidebar has no in-flow content to hold it open
3. `display: flex` (or grid) — or the content stacks *below* it

So `<Container><Sidebar />content</Container>` does not work: `Container` is a
block, and its `overflow-x: auto` (a scroll box) also clips an overlay sheet. Use
`SidebarContainer`, which is exactly those three requirements and no page
chrome:

```svelte
<SidebarContainer height="400px">
  <Sidebar>...</Sidebar>
  <main>Content, beside the sidebar</main>
</SidebarContainer>
```

Any element works if you supply them yourself:

```svelte
<div style="container-type: inline-size; display: flex; height: 400px">
  <Sidebar>...</Sidebar>
  <main>Content</main>
</div>
```

### Container

`Container` is the workhorse section wrapper: full width of its parent, capped at
`--container-max-width` (900px default), centered, with its own surface colors and
padding. Nest freely; use several down a page to separate sections.

**Size a Container with `maxWidth`, not a width.** `maxWidth` is the prop, and it's
almost always the one you want:

```svelte
<Container maxWidth="40rem">Centered, capped at 40rem, still fluid below that</Container>
```

A max-width lets the Container shrink to fit a phone, a sidebar, or a SplitPane
panel; a fixed width does not shrink on its own. Reach for `--container-width`
only when you genuinely need a fixed-size region and you've thought about the
narrow case.

`max-width` always wins over `width` when the two conflict (standard CSS box
sizing), so pairing `--container-width` with `maxWidth="100%"` does **not**
overflow — the actual size becomes `min(--container-width, 100% of the
parent)`, shrinking to fit a narrow parent same as ever. The `maxWidth="100%"`
here is not a no-op alongside `--container-width`: it's what makes the fixed
width just a _cap_, safe on any viewport, rather than a floor.

```svelte
<!-- ✅ Fixed size on room to spare, shrinks on a narrow parent -- never overflows -->
<Container --container-width="24rem" maxWidth="100%">Explicit width</Container>

<!-- ⚠️ Actually overflows any viewport under 24rem: maxWidth is missing, so
     nothing constrains --container-width down to the parent's size -->
<Container --container-width="24rem">Explicit width</Container>
```

Other sizing details:

- It fills available width with `width: var(--container-width, 100%)`, then caps it
  with the `maxWidth` prop / `--container-max-width` fallback chain.
- Box-sizing is border-box, so padding is included, and automatic horizontal margins
  center it when capped.
- `marginBlock` (default `var(--gap)`) controls top/bottom spacing; `marginInline`
  (default `auto`) controls the horizontal centering. Override either
  independently — `marginBlock="0"` removes vertical rhythm without disturbing
  centering; see [Margin: marginBlock and marginInline](#margin-marginblock-and-margininline).
- Keep the 100% width default in column flex contexts such as SplitPane panels.
  Without it, inline-size containment plus automatic side margins can collapse the
  content width to zero. A horizontal flex row with siblings may need an explicit
  sizing choice; additional fixed side margins are outside the width.

### Card — **gotcha: Card is already sized**

`Card` is meant to feel like a notecard. It ships with `--card-width: 420px`
and tightens its own padding when it is narrow. **On a wide screen it is not a
generic panel and it will not fill its parent.** In a pane 600px or narrower
it snaps down to `--card-width-small` (250px) -- the step you see when you drag
a SplitPane narrower. On a phone (a viewport 600px or narrower) it fills the
width it's given instead, because a 250px card adrift in a phone screen helps
nobody. It never gets wider as its container gets narrower, and it never
overflows its container: `--card-width` is a preferred width, capped to the
space available.

A `width` or `height` passed as a prop is different: it is the size that card
*is*, so it holds in every tier. `<Card width="100%">` fills a narrow column
rather than snapping to 250px, and `<Card height="340px">` stays 340px tall.
(`width` is still capped to the space available.) Set `--card-width` /
`--card-height` -- on the Card or in a theme -- for a default the tiers may
change.

If a Card looks mysteriously narrow, that's the design — not a bug to patch with
`width: 100%` on the wrapper.

Both `Card` and `Container` paint a surface background and padding by default —
that part isn't the difference. `Card` additionally always has a box-shadow.
`Container` never does (no shadow prop exists), and only gets a border if you
pass `border`. Reaching for `Card` to get a shadow-and-surface panel makes sense;
reaching for it just to get a surface color, on something that should be
full-width, is the mistake this gotcha exists to catch — that's a `Container`.

```svelte
<!-- ✅ A card of a thing -->
<Card>
  {#snippet header()}<h3>Ada Lovelace</h3>{/snippet}
  <p>Grade 9 · Homeroom 12</p>
  {#snippet footer()}<Button>Open</Button>{/snippet}
</Card>

<!-- ✅ Need a full-width panel instead? That's a Container. -->
<Container>...</Container>

<!-- ⚠️ Only if you really want a wide card -->
<Card width="100%">...</Card>
```

### Bar — **gotcha: Bar is not a generic inline container**

`Bar` is a full-width horizontal bar with a border above and below, a minimum height
of ~3em, `justify-content: space-between`, and a bottom margin. It's a piece of page
furniture — a section header, a toolbar, an action strip.

It is **not** the way to put two things next to each other. That's `Inline`.

```svelte
<!-- ✅ A section header bar -->
<Bar>
  <h2>Students</h2>
  <Button primary>Add student</Button>
</Bar>

<!-- ❌ Don't use Bar to group a couple of controls -->
<Bar>
  <Button>Save</Button>
  <Button>Cancel</Button>
</Bar>

<!-- ✅ Use Inline -->
<Inline>
  <Button primary>Save</Button>
  <Button>Cancel</Button>
</Inline>
```

### Inline and Stack — the generic flex helpers

`Inline` (row) and `Stack` (column) are unopinionated: display flex, a gap, no
surface, no border, no margin and no padding by default. (Before 1.4.0 they took
the inherited theme `--padding`, so a `padding="0"` on every one was a common
workaround; it is now the default and can go. Set `padding`, or
`--inline-padding` / `--stack-padding`, when you do want some.) When you just need things beside or
below each other, these are the answer.

```svelte
<Stack gap="1rem">
  <Inline split>
    <Tag info>Draft</Tag>
    <Button primary>Publish</Button>
  </Inline>
  <Table>...</Table>
</Stack>
```

- `Inline` supports `wrap`, `split`, `fill`, and `stretch`.
- `Stack` supports `split`, `justify`, `center`, `fill`, and `stretch`.
- `Stack` zeroes the block margins of its direct children — spacing comes from `gap`.
  That's exactly why it's wrong for prose (see below).
- `Stack` stretches its children across its width (`align-items: stretch`) --
  except buttons, which keep the width of their label. Use `width="100%"` on a
  `Button` that should span the column.
- A Stack earns its place when the column has a height to fill: `<Stack fill split>`
  pins one group to the top of a sidebar or fixed-height Card and another to the
  bottom. If you are only putting things one under another, normal flow already
  does that.

### What every theme starts from

`vars/calm.css` (loaded by `defaults.css`) sets the structure themes inherit:
buttons, cards and lists sit flat and only dialogs, menus and tooltips cast a
shadow; a Card's header is divided by a hairline, not a tinted band; a
Fieldset is a labeled group (pass `border` for a box); tables use hairlines;
headings are 600 on a tighter scale; checkboxes and radios are outlined, and
checking one does not change its label's weight. Palettes pick colors on top
of that. A theme that wants depth sets the generic `--shadow-*` variables and
every component gets it back (Material does). For a fully neutral look, use
`themes/quiet.css`.

### Theme categories and fallback chains

`--ui-*` is the shared interface **typography** category (labels, buttons,
menus, tabs). `--control-*` supplies control **colors and geometry** (padding,
corners, and borders where enabled). For example, Button padding reads
`--button-padding` → `--control-padding` → `--padding`; its typography reads
`--button-font-family` → `--ui-font-family` → `--font-family`. Select geometry
reads `--select-*` → `--input-*` → `--control-*` → the global fallback.

Semantic roles such as `--primary-*` and `--secondary-*` select palettes; they
no longer supply component padding, radius or typography, and quiet chrome no
longer falls back to `--secondary-*` (it is the `control` family; see Color
families). `--surface-*` remains the shared surface category. A component value takes precedence over its
category: omit `--input-padding` if inputs should follow `--control-padding`.

Migration: move interface typography overrides from `--control-font-*` to
`--ui-font-*`, and input geometry from `--ui-*` to `--control-*` or
`--input-*`. Input and Select colors and edges are the `field` family: by
default a fill and a 1px edge mixed from the surface they sit on, so a field
is visible on any surface and never reads as a button. Theme them with
`--field-bg/-fg`, `--field-border-color` and `--field-square-radius`; make
underline fields with `--field-border-top: none; --field-border-inline: none`
or `vars/underline-fields.css`. See docs/color-families.md. Use `--surface-*` in place of legacy `--block-*` / `--top-*` surface
fallbacks. Select no longer takes geometry/colors from menu/surface defaults;
use input/control variables or explicit select variables. Theme variables like
`--secondary-padding` and `--primary-font-weight` no longer affect controls;
use the component or its appropriate category. Warning buttons now share base
button typography rather than becoming uppercase through `--warning-text-transform`.
Menu item geometry no longer
falls back to Button geometry; use `--menu-item-*` or `--control-*`.

### Border presence versus border appearance

A naked `--border` (or `--border-top`, etc.) themes components that opt into
default borders, such as Tile, Select and Container with `border`. It does
not add borders to borderless components such as Inline and Stack. Explicit
component/category variables still work: use `--inline-border`,
`--stack-border-bottom`, `--button-border`, or `--surface-border` to request
borders on the corresponding components. Radius variables are independent:
`--border-radius` and `--square-radius` retain their existing roles.

Migration: if a theme previously relied on naked `--border` to add borders to
borderless components, replace that with the relevant component/category
variables. Handwritten border rules in other components retain their existing
fallback chains.

### Margin: `marginBlock` and `marginInline`

`Bar`, `Card`, `Container`, `GridLayout`, `Stack`, `Inline`, `TextLayout`,
`RowContainer`/`Row`, `ColumnContainer`/`Column`, and `Tile` all accept
`marginBlock` and `marginInline` props. These map straight onto the native CSS
logical shorthands of the same name, which is the whole reason to reach for them
instead of a raw `style="margin-top: ..."`: one value sets both sides equal, two
space-separated values set start and end independently — no top/bottom prop pair
to remember, no 4-value `margin` shorthand order to get wrong.

The one exception is `TextLayout`'s `marginInline`: it places the *text* inside
the column (`"auto"`, the default, centers it; `"0 auto"` start-aligns it), and
the column itself always centers in its container. To move the whole column,
wrap it: `<Container marginInline="0 auto"><TextLayout>...</TextLayout></Container>`.

```svelte
<!-- Same space above and below -->
<Card marginBlock="1rem">...</Card>

<!-- Flush against whatever comes after it, gap above only -->
<Bar marginBlock="var(--gap) 0">
  <h2>Section</h2>
</Bar>

<!-- Centered horizontally, no vertical margin -->
<Container marginInline="auto" marginBlock="0">...</Container>
```

Pair these with the `--gap-xs`/`--gap-sm`/`--gap-md`/`--gap-lg`/`--gap-xl` scale
(4/8/16/24/32px, each a `calc()` multiple of `--gap`) rather than a one-off literal
— `marginBlock="var(--gap-lg) 0"` reads as "large gap above, flush below" and stays
in step with the rest of the app if `--gap`/`--padding` are ever retuned. These
tokens exist purely as values to opt into; nothing in the library defaults to them
internally, `gap` props still fall back to bare `--gap` (== `--gap-md`) as before.

Most components default both to `0` — plain margin-free boxes, matching how they
worked before this existed. `Container` is the exception: it has always centered
itself horizontally and kept a `--gap`'s worth of vertical rhythm by default, so
`marginInline` defaults to `auto` and `marginBlock` defaults to `var(--gap)` there
specifically.

`Bar` additionally still accepts the older `marginTop`/`marginBottom` props —
**deprecated**, but composed into the same block margin under the hood (with a
dev-mode console warning), so existing code keeps working. Prefer `marginBlock`
in new code: `marginBlock="0 1em"` is the same as `marginTop="0" marginBottom="1em"`
(Bar's old built-in default — flush on top, `1em` clear below).

### RowContainer and ColumnContainer

Specialized, sized container-query regions for predictable tile lanes/rails. Avoid
using them as generic flex wrappers — reach for them only when you explicitly need
fixed-size tile lanes or rails with predictable slot sizing. Otherwise `Inline` and
`Stack`.

### DataList vs Table

Use `DataList` when each row is a mini-layout with leading content, rich center
content, and trailing actions. Use `Table` for genuinely tabular data.

```svelte
<DataList iconSize="3rem" maxWidth="800px">
  <DataListItem>
    {#snippet start()}
      <img src="https://loremflickr.com/120/120/cat?lock=1" alt="Cat with yarn" />
    {/snippet}
    <h4>Cats And Yarn</h4>
    <p>Why cats love string toys and safer alternatives for play time.</p>
    {#snippet end()}
      <span>4 min read</span>
      <Button>Read</Button>
    {/snippet}
  </DataListItem>
</DataList>
```

---

### On a phone: what adapts without you

Don't write breakpoints for these; the components already do it at a
container (or viewport) width of 600px or less, or on a touch screen:

- `<Inline collapse>` stacks into a full-width column, buttons included.
- A `GridLayout` whose items can't fit two to a row gives the one column the
  full width. Grids of small items keep their item width.
- Cards drop their side margin on a phone (`--card-margin-inline-small` to
  choose one); GridLayout drops its side padding
  (`--grid-layout-padding-small`).
- `<Table sticky>` scrolls in its own box (at most
  `--table-max-height-small`, 70% of the screen tall) with its header stuck
  to the top of the box, instead of panning the whole page sideways.
- On a touch screen (`pointer: coarse`), Button, ButtonLink, the DropdownMenu
  trigger and the Sidebar's sheet button are at least `--touch-target-size`
  (44px); Checkbox, RadioButton and Toggle rows at least `--touch-row-size`
  (36px). Set either to `0` to keep desktop sizes.
- With `viewport-fit=cover`, Page keeps its header and footer content clear
  of the notch and home indicator, and its header bar's color runs behind
  the status bar. Without it, nothing changes.

## Text is HTML's job

**HTML was designed for text. Use it.** Headings are `<h2>`, paragraphs are `<p>`,
lists are `<ul>`. Wrap prose in `TextLayout` and it is typeset for you — measure,
line height, heading rhythm, first-heading margin collapse, link styling.

```svelte
<!-- ✅ Prose is prose -->
<TextLayout>
  <h2>How interventions work</h2>
  <p>Every plan has one or more measurements attached to it.</p>
  <ul>
    <li>Pick a measurement type</li>
    <li>Log data weekly</li>
  </ul>
</TextLayout>
```

```svelte
<!-- ❌ Don't rebuild typography out of flexbox -->
<Stack gap="0.5rem">
  <h2>How interventions work</h2>
  <p>Every plan has one or more measurements attached to it.</p>
</Stack>
```

`Stack` is a flex column: it strips the block margins off its children and replaces
them with a single uniform gap. That destroys the vertical rhythm — the space before
an `<h2>` should not equal the space between two `<p>`s. `Stack` is for **UI
elements**; `TextLayout` is for **text**.

### TextLayout has two widths: prose and figures

`TextLayout` keeps its **prose** — `<p>`, headings, lists, blockquotes — at a
comfortable reading measure (`--line-width`, 42rem by default). Its **box** is
wider: `--text-layout-wide-width`, 72rem by default. Anything else you place
in the flow — a `Table`, a demo, a `<figure>`, an image, a `Card` — gets that
wide column, so it is no longer squeezed down to 42rem. No prop needed:

```svelte
<!-- ✅ One TextLayout; the table breaks out, the prose stays at the measure -->
<TextLayout>
  <h2>Term results</h2>
  <p>Scores are aggregated across all sections.</p>
  <Table>...</Table>
  <p>Students below the threshold are flagged for follow-up.</p>
</TextLayout>
```

- **Symmetric by default.** The prose is centered in the wide column, so a
  figure sticks out evenly on both sides. For left-aligned prose with figures
  extending to the right, use `<TextLayout marginInline="0 auto">` (headings
  follow). `--prose-margin-inline="0"` on an ancestor does the same for every
  TextLayout and Card below it.
- **Full width is `100%`, not `100vw`.** `--text-layout-wide-width="100%"`
  fills the container. `100vw` ignores the parent's padding and counts the
  scrollbar, so it scrolls the page sideways.
- **Wide tables scroll inside themselves.** A `Table` grows to the wide column
  and then scrolls horizontally in its own strip; the page doesn't widen. The
  `sticky` variant (with a `thead` snippet) does too — its header scrolls
  sideways with the body and still sticks to the scrolling ancestor, which it
  needs, so give it one. See [Wide sticky tables](#wide-sticky-tables).
- **Where the rest goes.** A `<figure>`, or an `<img>` placed straight in the
  flow, is wide. An `<img>` inside a `<p>` stays at the measure. A `<pre>`
  code block keeps the measure and scrolls sideways when a line is long.
- **Figure spacing.** A figure placed straight in a `TextLayout` (`Table`,
  `Card`, `<figure>`, the docs' `DemoWithCode`) gets
  `--text-layout-figure-margin-block` above and below — `--gap-xl` by
  default — so the next heading doesn't sit flush against it. The
  component's own margin (`--table-margin-block`, `--card-margin-block`, a
  `marginBlock` prop) still wins.

Rule of thumb: **`TextLayout` wraps prose and the figures that belong to it**,
not page chrome. A `Bar`, a sidebar or a page-level `GridLayout` inside a
`TextLayout` is still almost certainly a mistake.

To change either width, set the variable rather than restructuring:

```svelte
<TextLayout --line-width="60rem">...</TextLayout>
<TextLayout --text-layout-wide-width="100%">...</TextLayout>
```

### You often don't need TextLayout at all

`TextLayout` is not the only component that typesets its contents. Many Contain
components already style the HTML you put inside them — headings get their scale
and rhythm, paragraphs and lists get a line height and a capped measure, links get
their treatment:

| Component      | Prose inside it is typeset, capped at                        |
| -------------- | ------------------------------------------------------------ |
| `Container`    | ~900px for the box; `<p>`/`<ul>` still capped at the measure |
| `Card`         | the card's own width, with container-query-scaled type       |
| `Dialog`       | the dialog's width                                           |
| `Tile`         | the tile                                                     |
| `Hero`         | the hero                                                     |
| `Table`        | cell contents                                                |
| `DataListItem` | the row's content region                                     |
| `Form`         | text between fields                                          |
| `Tooltip`      | the tooltip bubble                                           |
| `TextLayout`   | `--line-width` (42rem) — the tightest, prose-first option    |

So this is already fine, with no `TextLayout` in sight:

```svelte
<Card>
  <h3>Ada Lovelace</h3>
  <p>Grade 9 · Homeroom 12</p>
</Card>
```

**Where the measure sits.** Inside those components the capped measure is
**start-aligned**: a paragraph narrower than its Card sits against the Card's
leading edge like any other block. Only `TextLayout` centers it (it is the one
prose column). Override with `--prose-margin-inline` -- `auto` to center, `0`
to start-align; headings follow it (`--heading-margin-inline` sets them apart,
if you ever need that). (Before 1.4.0 every container centered
the measure, which dragged headings toward the middle of flex rows like `Bar`.)

**Outside all of them** -- a heading in a bare `Inline`, a `<p>` in a plain
`div` -- nothing is applied: headings and paragraphs keep the browser's own
styles.

Reach for `TextLayout` when the content is genuinely **an article** — a long run of
prose that wants a strict reading measure of its own, narrower than whatever
surface it's sitting on. For a paragraph or two inside a `Card`, `Dialog` or
`Container`, just write the HTML.

---

## The "Contain Way" - Styling with CSS Variables

Contain puts styling decisions at the scope where they belong. Choose a component
for structure/behavior, use its supported props for a one-off adjustment, and set
CSS custom properties on a common ancestor for shared styling.

The general philosophy is to define things at as high a level as possible and let them
cascade as they're meant to in CSS, rather than littering elements with inline styling.
As a rule, the goal should be to _lift style up_ as high as possible. You can tweak any
of the components by tweaking the CSS variables that define its layout: if it's an app-wide
tweak, those tweaks go in your base CSS file and will filter down.

If, on the other hand, you have just one _part_ of your App where you want to make changes, you
can do that there, so for example, you could have...

```svelte
<div class="some-custom-panel" style="--button-border-radius: 0">
  <!-- For some legitimate reason, I'd like all buttons to be
       square inside this div: I can declare that once here
       and every Contain <Button> inside will respect it -->
  ...
</div>
```

### Understand the cascade before overriding it

Custom properties inherit down the DOM, but a component decides which names it
reads. Setting `--bg` is a fallback, not a command that overrides every descendant's
more specific surface or semantic color. For example, the current Container reads
`--container-bg` → `--surface-bg` → `--bg`; the matching foreground
follows the same prefixes. A danger Button reads `--danger-bg` before `--button-bg`
and `--control-bg`. The exact chain is component/variant-specific: inspect its
props and stylesheet rather than guessing a variable name.

A theme may already define a more specific token, so changing `--bg` alone may
appear ineffective. Set the token the component actually reads:

```svelte
<Container --container-bg="#18212f" --container-fg="#eef2f8">
  Content on an explicitly dark surface
</Container>
```

### Direct Props → CSS Variables

Many components accept style-related props like `bg`, `fg`, `padding`,
`fontSize` and `marginBlock`. These become inline **custom-property
declarations**, not direct `background` or `padding` declarations. The
component's stylesheet reads those variables through its fallback chain:

```svelte
<Button bg="blue" fg="white" padding="1rem 2rem">Styled Button</Button>
<!-- Generates: style="--button-bg: blue; --button-fg: white; --button-padding: 1rem 2rem;" -->
```

This matters because the component's internal styles reference these variables with
fallback chains, maintaining the cascade. It also means these props are a _last
resort_, not a styling API to reach for by default — see
[What a good Contain app looks like](#what-a-good-contain-app-looks-like).

### Inline CSS Variables

You can also pass CSS variables directly using `--variable-name` syntax. These are passed through as-is:

```svelte
<Button --button-bg="navy" --button-fg="white" --button-padding="1rem">
  Custom Button
</Button>
<!-- Same effect as bg="navy" fg="white" padding="1rem" -->

<Dialog --dialog-min-width="600px" --dialog-underlay-color="rgba(0,0,0,0.5)">
  Dialog content
</Dialog>
```

Use props for convenience, or explicit `--var` syntax when you need to set variables
that aren't exposed as props.

### Which shorthands does a component take?

Not a list to memorise: a component accepts the shorthands its own stylesheet
actually reads. The groups are:

| Group | Props |
| --- | --- |
| Color | `bg`, `fg` |
| Box | `padding`, `borderRadius` |
| Margin | `marginBlock`, `marginInline` |
| Gap | `gap` |
| Typography | `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `textAlign`, `textTransform`, `textDecoration`, `fontFamily`, `fontVariant` |
| Size | `width`, `minWidth`, `maxWidth`, `height`, `minHeight`, `maxHeight` |

TypeScript will tell you which a given component takes, and an unsupported one
is a type error rather than a silent no-op. Every component that renders text
takes the typography group, so `fontSize` and `fontWeight` work on `Button`,
`Tag`, `Container`, `Card` and the rest alike.

These remain a _last resort_ for one-off adjustments. Reach for a CSS variable
on an ancestor first.

### Wrapper/Container Theming

Set variables on a parent element to theme all children:

```svelte
<div style="--primary-bg: darkblue; --primary-fg: white; --padding: 1rem;">
  <Button primary>Themed Primary</Button>
  <Button primary>Also Themed</Button>
</div>
```

### CSS Class Theming

Define themes in your stylesheets — **this is where most styling should live**:

```css
.dark-theme {
  --bg: #1a1a1a;
  --fg: #ffffff;
  --primary-bg: #4a90d9;
  --primary-fg: #ffffff;
  --surface-bg: #222222;
  --surface-raised-bg: #2d2d2d;
  --control-bg: #3a3a3a;
  --control-fg: #ffffff;
  --border-color: #444;
}
```

```svelte
<div class="dark-theme">
  <Container>
    <Button primary>Dark Theme Button</Button>
  </Container>
</div>
```

---

## Attributes, `class` and testing hooks

Components forward the attributes you set to the real element underneath, so
you can label, test and hook into them like any HTML element. This is what
makes them usable in a real app rather than only in a demo.

### Accessibility attributes

`aria-*`, `role`, `id`, `tabindex` and friends all reach the element:

```svelte
<Container id="main-content" aria-label="Search results" role="region">
  ...
</Container>

<Button aria-describedby="save-hint" aria-keyshortcuts="Control+S">Save</Button>
<p id="save-hint">Saves without leaving the page.</p>
```

For components that wrap a control — `Checkbox`, `Toggle`, `RadioButton` —
attributes land on the **control**, which is what your `aria-describedby` and
`required` are describing, while `class` and `style` land on the wrapper the
component's CSS targets:

```svelte
<Checkbox name="terms" required aria-describedby="terms-hint">
  I accept the terms
</Checkbox>
<span id="terms-hint">You can withdraw consent later.</span>
```

### Naming a component's own controls

Some components render a control you did not write, so setting `aria-label` on
the component would label the wrong thing. Those take an explicit prop, and the
default is deliberately generic — replace it with what the action means in your
app:

```svelte
<!-- The close button is labeled "Remove" by default. Say what it removes: -->
<Tag onclose={dropFilter} closeLabel="Stop filtering by {author}">{author}</Tag>

<Progress value={pct} progressLabel="Uploading photos" />
<SplitPane resizerLabel="Resize the preview" />
<Sidebar expandLabel="Show filters" collapseLabel="Hide filters" />
```

A screen-reader user hearing "Remove, button" five times in a row learns
nothing. `closeLabel="Stop filtering by Ursula Le Guin"` is what makes a row of
tags navigable.

### Test hooks

`data-*` attributes pass straight through, so components are addressable from
Playwright, Testing Library or anything else:

```svelte
<Button data-testid="submit-order">Place order</Button>
<DataListItem data-testid="order-row" data-order-id={order.id}>...</DataListItem>
```

```ts
await page.getByTestId("submit-order").click();
```

### Custom classes

`class` is **added to** the component's own class, never replacing it, so the
component keeps its styling:

```svelte
<Card class="featured">...</Card>
<!-- renders: class="card featured" -->
```

Two things to know:

**Your class must be defined globally.** Svelte scopes styles to the component
that declares them, so a class you write in a page's `<style>` block will not
apply to a component's element unless you use `:global`:

```svelte
<Card class="featured">Highlighted</Card>

<style>
  /* Without :global, Svelte scopes this away and nothing happens */
  :global(.featured) {
    --card-bg: var(--primary-bg);
    --card-fg: var(--primary-fg);
  }
</style>
```

**Prefer setting variables to overriding properties.** A class that sets
`--card-bg` works with the cascade; one that sets `background` fights the
component's own rules and will need `!important` sooner or later. Use `class`
as a *hook* — for test selectors, for third-party utility CSS, for targeting a
group of components — and let CSS variables do the styling.

### `style`

An inline `style` is kept alongside the component's variables rather than
replacing them, and your declarations win:

```svelte
<Tag bg="rebeccapurple" style="vertical-align: baseline">Draft</Tag>
<!-- style="--tag-bg: rebeccapurple;vertical-align: baseline" -->
```

Use it for genuinely one-off positioning. Anything reusable belongs in a class
or a variable on an ancestor.

### What does not forward

A few components have no single element to forward to, and take no attributes:
`FormProvider` and `Code` render no element of their own; `ResponsiveText`
renders one element per breakpoint; `Table`'s sticky mode renders a second,
hidden copy of the header for measuring, so an `id` would appear twice. Wrap them
if you need a handle.

**Testing a sticky `Table`.** That header copy is `inert` and `aria-hidden`, so
role queries (`getByRole('columnheader')`, a header button by its name) find each
header once, and it is out of the focus order. Text queries and plain
`querySelectorAll('th')` still see both copies -- scope them to
`.fixed-table-head`, the one people see. The body also ends with a zero-height
`tbody.column-ruler` (one empty cell per column), so exclude it when counting
rows: `tbody:not(.column-ruler) > tr`.

**Sticky table markup.** The named snippets include their row groups; they are
not row-only slots. `thead()` must render a `<thead>` containing its rows, and
`tbody()` must render a `<tbody>` containing its rows. Bare `<tr>` children are
tolerated in sticky mode so an accidental omission does not produce a visible
second header, but development builds warn because direct rows are not semantic
table markup. This contract only applies to `<Table sticky>`; a plain `Table`
remains a transparent styling wrapper.

### Wide sticky tables

A `<Table sticky>` too wide for its column scrolls sideways in its own strip
(`.table-body-strip`); the header sits in a matching strip, kept at the same
scroll position, so a trackpad swipe over either moves both. Vertically the
header still sticks to the nearest scrolling ancestor (a `Page`'s content
panel), at `--table-sticky-top`. The horizontal scrollbar is at the bottom of
the table. In a small container or viewport (600px or less), the table also
gets its own vertical scroll box, capped at `--table-max-height-small`
(default `70dvh`, with a `70vh` fallback). The header sticks to the top of
that box; horizontal synchronization and frozen columns work inside it.

- **Width.** Once it can scroll, a sticky table keeps its natural width
  (`--table-width`, default `max-content` for sticky tables) instead of
  squeezing every column toward one word per line. Each cell is capped at
  `--table-cell-max-width` (default `20em`) and wraps past it, so one long
  note can't stretch its column across the screen. `--table-width: auto`
  restores fit-to-container; `--table-cell-max-width: none` lifts the cap.
- **Frozen columns.** `stickyColumns={n}` freezes the first `n` columns,
  spreadsheet-style, in the header and the body. Colspans and rowspans are
  counted; a cell spanning past the frozen block scrolls with the rest.
  Frozen data cells paint `--table-frozen-bg` (default: the table's own
  background, `--current-bg`) so content scrolling under them doesn't show
  through; the block ends in the thick first-column divider.

```svelte
<Table sticky stickyColumns={1}>
  {#snippet thead()}
    <thead><tr><th>Student</th>{#each fields as f}<th>{f}</th>{/each}</tr></thead>
  {/snippet}
  {#snippet tbody()}
    <tbody>
      {#each students as s}
        <tr><th>{s.name}</th>{#each fields as f}<td>{s[f]}</td>{/each}</tr>
      {/each}
    </tbody>
  {/snippet}
</Table>
```

Frozen cells are marked `data-contain-frozen` (plus `first` / `edge` on the
outermost ones), in both tables.

---

## Semantic Variants

For common use cases like actions and status, use the built-in semantic props
rather than colors:

```svelte
<Button primary>Save</Button>
<Button danger>Delete</Button>
<Button success>Confirm</Button>
<Button warning>Caution</Button>
<Button info>Learn More</Button>

<Tag success>Active</Tag>
<Tag danger>Error</Tag>
<CircleButton danger>×</CircleButton>
```

**Available semantic variants:**

| Prop        | Use Case              | Default Color |
| ----------- | --------------------- | ------------- |
| `primary`   | Main/important action | Blue          |
| `secondary` | Less emphasis         | Gray          |
| `warning`   | Caution needed        | Orange        |
| `danger`    | Destructive action    | Red           |
| `success`   | Positive/confirmation | Green         |
| `info`      | Informational         | Light Blue    |

**Components supporting semantic variants:**

- `Button`, `ButtonLink`, `CircleButton`
- `Tag`
- `Text` (also `muted`; colors text on its surrounding surface)

### Customize Semantic Colors Globally

Override the semantic color variables in your app's CSS:

```css
:root {
  --primary-bg: #0066cc;
  --primary-fg: #ffffff;
  --danger-bg: #dc3545;
  --danger-fg: #ffffff;
  --success-bg: #28a745;
  --success-fg: #ffffff;
  --warning-bg: #ffc107;
  --warning-fg: #000000;
  --info-bg: #17a2b8;
  --info-fg: #ffffff;
}
```

These surface pairs style filled variants such as `<Button danger>`. Also define
`--primary-color`, `--danger-color`, `--success-color`, `--warning-color`, and
`--info-color` when their Text ingredients should change; on `:root` they are independent
inputs, not inferred from the bg/fg pairs. (Set inline on an element, `--X-color` also
sets that element's `--X-bg`; see [Changing a role locally](#changing-a-role-locally).)

### Changing a role locally

`--primary-color` on `:root` seeds the whole theme. On any other element it is
an **accent** for that subtree: the role's fill pair, text tone and heading tint
follow it, and the neutral palette (surfaces, borders) does not:

```svelte
<Container style="--primary-color: seagreen">
  <Bar primary>…</Bar>
</Container>
<Container style="--primary-bg: gold">   <!-- only -bg: -fg is derived for contrast -->
  <Bar primary>…</Bar>
</Container>
```

Set it on the element's inline `style` (or `style:--primary-color`). From a
stylesheet rule you must also restate `--primary-bg`/`--primary-fg`. For the
full model, see [docs/color-roles.md](docs/color-roles.md).

For **text** in a role's color, don't write `color: var(--primary-bg)`; that's a
background color and ignores the surface. Use `<Text primary>` or
`style:color="var(--primary-text-fg)"`, which is mixed against the surface it sits on.

### Component Category Variables

Target component categories for broader changes:

```css
/* Style all form controls */
:root {
  --control-bg: #f0f0f0;
  --control-fg: #333;
  --control-padding: 0.5rem 1rem;
}
```

---

## Common Patterns

### Forms with FormItem

FormItem provides responsive label/input layouts:

```svelte
<script>
  import { Form, FormItem, Input, Button } from "contain-css-svelte";
</script>

<Form>
  <FormItem>
    {#snippet label()}Username{/snippet}
    <Input type="text" placeholder="Enter username" />
  </FormItem>

  <FormItem>
    {#snippet label()}Password{/snippet}
    <Input type="password" />
  </FormItem>

  <FormItem>
    {#snippet label()}&nbsp;{/snippet}
    <Button primary>Submit</Button>
  </FormItem>
</Form>
```

Use `FormProvider` to set defaults for all FormItems:

```svelte
<FormProvider layout="above" fullWidth>
  <FormItem>
    {#snippet label()}Stacked Label{/snippet}
    <Input />
  </FormItem>
</FormProvider>
```

If you want `layout="side"` to stay horizontal in a narrow container, disable
the built-in collapse:

```svelte
<FormProvider layout="side" collapseSide={false} --form-label-width="8em">
  <FormItem fullWidth>
    {#snippet label()}Status{/snippet}
    <Input />
  </FormItem>
</FormProvider>
```

### Checkboxes and RadioButtons

**Single Checkbox with `bind:checked`:**

```svelte
<script>
  import { Checkbox } from "contain-css-svelte";

  let agreeToTerms = $state(false);
</script>

<Checkbox bind:checked={agreeToTerms}>
  I agree to the terms and conditions
</Checkbox>
```

**Checkbox Groups with `bind:group`:**

Use `value` and `bind:group` to create a group where multiple items can be selected. The `group` will be an array of selected values:

```svelte
<script>
  import { Checkbox } from "contain-css-svelte";

  let toppings = ['Lettuce', 'Tomato', 'Onion', 'Pickles', 'Cheese'];
  let selectedToppings = $state(['Tomato']); // Pre-select Tomato
</script>

{#each toppings as topping}
  <Checkbox bind:group={selectedToppings} value={topping}>
    {topping}
  </Checkbox>
{/each}

<p>Selected: {selectedToppings.join(', ')}</p>
```

**RadioButton Groups:**

RadioButtons work similarly but only allow one selection. The `group` will be a single value:

```svelte
<script>
  import { RadioButton } from "contain-css-svelte";

  let sizes = ['Small', 'Medium', 'Large'];
  let selectedSize = $state('Medium');
</script>

{#each sizes as size}
  <RadioButton bind:group={selectedSize} value={size}>
    {size}
  </RadioButton>
{/each}

<p>Selected size: {selectedSize}</p>
```

Always bind (`bind:checked`, `bind:group`, `bind:value`) rather than wiring
`onchange` handlers and casting events.

**Boxed options:** `boxed` outlines the whole label, so its text reads as
part of the control, and gives the checked option the accent edge and a faint
tint. Good for a short list of choices that each deserve a line (plans,
shipping speeds); plain checkboxes stay better for long or dense lists.

```svelte
<RadioButton boxed value="monthly" bind:group={plan}>Monthly</RadioButton>
<RadioButton boxed value="yearly" bind:group={plan}>Yearly, save 20%</RadioButton>
```

**Styling Checkboxes:**

```svelte
<Checkbox --checkbox-checked-bg="green" bind:checked={val}>
  Custom checked color
</Checkbox>

<!-- Key CSS variables -->
<!-- --checkbox-bg, --checkbox-fg (unchecked state) -->
<!-- --checkbox-checked-bg, --checkbox-checked-fg (checked state) -->
<!-- --checkbox-size (defaults to font-size) -->
```

### Toggle

`Toggle` is checkbox-backed and best for binary on/off settings.

```svelte
<script>
  import { Toggle } from "contain-css-svelte";

  let notifications = $state(true);
  let wifi = $state(false);
</script>

<Toggle bind:checked={notifications}>
  {#snippet onLabel()}Notifications{/snippet}
</Toggle>

<Toggle bind:checked={wifi}>
  {#snippet offLabel()}Off{/snippet}
  {#snippet onLabel()}Wi-Fi{/snippet}
</Toggle>
```

Useful variables: `--toggle-width`, `--toggle-height`, `--toggle-bg`,
`--toggle-on-bg`, `--toggle-thumb-bg`.

### Modal Dialogs

```svelte
<script>
  import { Dialog, Button } from "contain-css-svelte";

  let showDialog = $state(false);
</script>

<Button onclick={() => showDialog = true}>Open Dialog</Button>

<Dialog
  open={showDialog}
  modal={true}
  dismissible={true}
  onclose={() => showDialog = false}
>
  <h2>Dialog Title</h2>
  <p>Dialog content goes here.</p>
  <Button onclick={() => showDialog = false}>Close</Button>
</Dialog>
```

`onclose` is a report, not a request: it runs once, after the dialog has
closed, whoever closed it -- Escape, the close button, the backdrop (with
`dismissible`), or your own code setting `open` to false. It is where you set
your state back, and there is no way to decline a close from it. To ask "are
you sure?", keep the question in a dialog of its own rather than trying to
hold this one open.

`dismissible` closes the dialog on a click on the backdrop -- the area outside
it -- and only that. A click inside, including one made by the keyboard or by
script, never dismisses.

`modal` is read when the dialog opens. Changing it while the dialog is open has
no effect until it is closed and opened again, because a browser will not
switch an open dialog between modal and non-modal.

Note that a non-modal dialog (`modal={false}`) is not closed by Escape: that is
the browser's behavior, not this component's.

### Responsive Layouts with Container Queries

Components respond to their container, not viewport:

```svelte
<Container style="width: 300px;">
  <FormItem>
    {#snippet label()}Stacks on narrow{/snippet}
    <Input />
  </FormItem>
</Container>

<Container style="width: 600px;">
  <FormItem>
    {#snippet label()}Side-by-side on wide{/snippet}
    <Input />
  </FormItem>
</Container>
```

### Small screens: the `-small` variables

Contain's responsive behavior follows three rules:

1. **Outer size follows the small tier.** Things that stand alone -- a Card,
   a Container, a DataList -- fill the width they're given on a phone.
   Things that come in a collection -- Tiles in a grid -- shrink so several
   still fit per row. In a narrow pane on a wide screen, a Card snaps to its
   small size (250px) rather than filling. Nothing gets wider as its
   container gets narrower.
2. **Inner density can follow a component's own width.** A narrow Card
   tightens its padding; a DataList row moves its trailing actions onto
   their own line.
3. **Text may follow the room it has, down to a floor -- but not on a
   phone.** Card, Tile and DataList size their type by their own width:
   1.25px more or less for every 100px either side of the size they were
   designed at (Card 420px, Tile 192px, DataList 420px). A Card reads
   larger as the one thing across a wide page, smaller at the bottom of a 300px
   sidebar; a Tile made wider reads larger; a DataList tightens in a narrow
   pane but doesn't grow past its set size in a wide one. A Card's footer
   is a caption: it starts a step under the body (`--card-footer-font-size`,
   `0.875em`) and slides from there. Text never slides under the floor for its kind,
   and on a phone, where the component is most of the screen, body text and
   titles don't shrink at all. The floors are theme tokens:

   | Token | For | Default |
   | --- | --- | --- |
   | `--font-size-min-input` | text you type into (Input, a native Select), on touch screens | `16px` -- iOS zooms the page on focus below this |
   | `--font-size-min-text` | body copy, card headers, list titles | `14px` |
   | `--font-size-min-caption` | card footers, the line under a list title | `12px` |

   A floor only stops sliding: text you set smaller than its floor stays
   the size you set. The knobs, per component or for everything at once:

   | Variable | Default | |
   | --- | --- | --- |
   | `--card-font-size-slope`, `--tile-font-size-slope`, `--data-list-font-size-slope`, `--font-size-slope` | `0.0125` | px per px of width; `0` turns the scale off |
   | `--card-font-size-anchor`, `--tile-font-size-anchor`, `--data-list-font-size-anchor` | `420px`; a default 192px Tile's content width; `420px` | the width at which text is its set size |
   | `--card-font-size-max-scale`, `--tile-font-size-max-scale`, `--data-list-font-size-max-scale` | `1.25`, `1.25`, `1` | how far it may grow |

   `--card-font-size-small` / `-large` still pin a Card to one size per
   tier instead.

The mechanics:

Sized components have a **small tier**: when the space they're given is
600px wide or less (a phone, or a narrow pane on a desktop), they read a
`-small` twin of their size variables. You don't have to write a media query
to make a Tile, Bar or Container behave on a phone -- the defaults already
do, and you tune them with variables like everything else.

In the small tier, for each property:

1. `--{component}-{property}-small` wins if you set it;
2. otherwise your regular `--{component}-{property}` is kept -- a size you
   chose on purpose is never overridden behind your back;
3. otherwise the component's own small default applies.

| Component | Small-tier variables | Small default |
| --- | --- | --- |
| `Tile` | `--tile-width-small`, `--tile-height-small` | 160px wide (two per row on a 360px phone), height from the aspect ratio |
| `GridLayout` | `--grid-layout-gap-small`; tile tracks follow `--tile-width-small` | same as regular |
| `Bar` | `--bar-padding-small`, `--bar-gap-small`, `--bar-min-height-small` | same as regular |
| `Container` | `--container-padding-small` | same as regular |
| `Card` | `--card-width-small`, `--card-height-small`, `--card-padding-small`, `--card-font-size-small` | 250px in a narrow pane; fills the width (100%) on a phone |
| `DataList` | `stackable` (on by default), `--data-list-item-font-size-small` | the `end` region (tags, buttons) moves under the content |

```svelte
<!-- Slimmer app bar on phones, roomier tiles everywhere else -->
<div style="--bar-padding-small: 4px; --tile-width: 220px; --tile-width-small: 150px;">
  ...
</div>
```

"The space they're given" is the nearest container ancestor (`Page`
content, `Container`, `Card`...) **or** the viewport, whichever is
narrower -- so a component dropped straight into a page with no container
around it still knows it's on a phone.

A `Tile`'s 3:4 shape (`--tile-aspect-ratio`) is a minimum height, so a tile
with more content than its shape holds grows instead of spilling out. Set
`--tile-height` (or `height`) to pin it; `height="auto"` drops the shape and
sizes the tile to its content.

### Accordions

Uses native `<details>` for accessibility:

```svelte
<Accordion>
  {#snippet summary()}Click to expand{/snippet}
  <p>Expanded content here</p>
</Accordion>
```

### Tooltips

Uses the native `popover` attribute. **The trigger is the child**; the tip text is
the `tooltipText` prop.

```svelte
<Tooltip tooltipText="Save this record">
  <Button>Save</Button>
</Tooltip>
```

Position defaults to bottom/right and auto-flips near a screen edge. Override with
`vertical="top|bottom"` and `horizontal="left|right"`:

```svelte
<Tooltip tooltipText="Careful!" vertical="top" horizontal="left">
  <CircleButton danger>×</CircleButton>
</Tooltip>
```

**Markup inside a tooltip** uses the `tooltip` snippet instead of `tooltipText`.
Add `block` when that markup contains block elements — it switches the wrapper from
a `<span>` to a `<div>` so you aren't nesting `<p>`/`<ul>` inside inline elements:

```svelte
<Tooltip block>
  <Button>Fancy Tooltip Button</Button>
  {#snippet tooltip()}
    <p>This button is <i>extra fancy</i>:</p>
    <ul>
      <li>Item 1</li>
      <li>Item 2</li>
    </ul>
  {/snippet}
</Tooltip>
```

Tooltips show on hover _and_ on focus, and are escape-dismissible, so keyboard
users get them for free. Tooltip content mounts lazily on first show — a grid of
hundreds of rich tooltips costs nothing until hovered — and an open tooltip keeps
up with its target when the page scrolls.

The child can be anything: an element, bare text (`<Tooltip tooltipText="Raw
score">{student.score}</Tooltip>`), or a component you've passed custom
properties to.

### Tab Navigation

```svelte
<script>
  import { TabBar, TabItem } from "contain-css-svelte";

  let activeTab = $state("home");
</script>

<TabBar>
  <TabItem active={activeTab === "home"} onclick={() => activeTab = "home"}>
    Home
  </TabItem>
  <TabItem active={activeTab === "about"} onclick={() => activeTab = "about"}>
    About
  </TabItem>
</TabBar>
```

Tabs that don't fit scroll sideways (pass `wrap` to let them wrap instead).
By default, the strip and selected tab take the containing surface's colors;
inactive tabs are recessed with a small mix toward that surface's foreground.
The selected tab keeps a subtle top-and-side edge so its rounded shape remains
visible even when its fill matches the panel. `--tab-active-border` overrides it.
This follows a Card, a primary Bar, or a custom background as well as the page.
`--tab-recess-amount` (default `6%`) controls that mix. Explicit `--tab-bar-bg`,
`--tab-bg` and `--tab-active-bg` still override these defaults.

Set `--tab-indicator-height` on a `TabBar` or its containing theme to turn on
the sliding underline. The default height is `0`. The indicator slides and
resizes from the old tab to the new one and spans both buttons of a closable
tab. TabBar draws it inside the scrolling strip, so it scrolls with
the tabs, and re-places it when tabs are added, removed or resized, the bar
resizes or fonts load. It never animates on first paint, moves without a
transition under `prefers-reduced-motion: reduce`, hops between rows (rather
than sliding) in a `wrap` bar, and is hidden when no tab is active.

The **Underlined Tabs** theme preset (`contain-css-svelte/vars/underlined-tabs.css`)
sets a `2px` indicator, square corners, and flat tabs. It also provides a static
selection underline before hydration. Configure `--tab-border-radius`,
`--tab-border`, and `--tab-active-border` to control the tab shape independently.
Use `--tab-border-bottom` and `--tab-active-border-bottom` for a baseline under
the individual tabs, and `--tab-bar-border-bottom` for the rule under the strip.
Set `--tab-bg` to `transparent` for flat tabs that still get a hover tint.
The hover mix uses the tab background as a CSS color.

| Variable                      | Effect                                                    |
| ----------------------------- | --------------------------------------------------------- |
| `--tab-indicator-height`      | Thickness; `0` (the default without the preset) paints nothing, the preset sets `2px` |
| `--tab-indicator-transition`  | Duration and easing of the slide (preset: `350ms cubic-bezier(0.25, 0.8, 0.35, 1)`) |
| `--tab-indicator-color`       | Color, read from the **active tab**; default that tab's text color |
| `--tab-indicator-tint-amount` | Treat that color as a *target* and mix this much of it into the indicator's own foreground; unset means the color exactly (`100%`) |

`--tab-indicator-color` is resolved on each tab, so every tab can have its own
underline color, and the color blends during the slide over the same
duration:

```svelte
<script>
  import { TabBar, TabItem } from "contain-css-svelte";
  let selected = $state("brandy");
</script>

<TabBar style="--tab-indicator-height: 3px;">
  <TabItem
    active={selected === "brandy"}
    onclick={() => (selected = "brandy")}
    style="--tab-indicator-color: #5c3317"
  >Brandy Balls</TabItem>
  <TabItem
    active={selected === "beans"}
    onclick={() => (selected = "beans")}
    style="--tab-indicator-color: #2d6a4f"
  >Green Beans</TabItem>
</TabBar>
```

Setting it on the TabBar itself works as a bar-wide color (tabs inherit it).
The color is read when the active tab changes or the tabs re-measure, not when
a theme swap alone changes it.

### Colors that came from somewhere else

A color chosen to fill a tab -- a brand, a category, a per-item palette -- is
not necessarily readable as a thin line on the bar behind it: a pale one can
land near 1:1 against the page, and so can a near-black one on a dark theme.
`--tab-indicator-tint-amount` turns the color into a target and mixes it into
the foreground the indicator inherits, exactly as a heading tint
(`--heading-tint-amount`) or a link (`--link-text-amount`) does. That
foreground belongs to the surface, so one declaration covers a light and a
dark theme:

```svelte
<TabBar style="--tab-indicator-height: 3px; --tab-indicator-tint-amount: 50%">
```

Each tab still names its own color; the bar decides how far to take it. Since
the mix happens in CSS on the indicator, `currentColor` resolves where the
indicator sits -- not on the active tab, which may carry a role's foreground of
its own.
Buttons that belong on the tab row but aren't tabs go in the `actions`
snippet, not among the tabs: they sit at the end of the row on a wide
screen and get their own row above the tabs on a phone.

```svelte
<TabBar>
  <TabItem active>Assignments</TabItem>
  <TabItem>Plans</TabItem>
  {#snippet actions()}
    <Button onclick={refresh}>Refresh</Button>
    <Button primary onclick={newPlan}>New plan</Button>
  {/snippet}
</TabBar>
```

Closable tabs (an app with several documents open) take `onclose`. The tab
gets a close button beside its own button; Delete on the focused tab and a
middle-click also call it. Clicking the close button does not activate the
tab. Name the thing in `closeLabel` (default `"Close tab"`) so a screen reader
can tell the close buttons apart. Remove the tab from your list in `onclose`:
the component only reports the request.

```svelte
<TabBar>
  {#each docs as doc (doc.id)}
    <TabItem
      active={doc.id === activeId}
      onclick={() => (activeId = doc.id)}
      onclose={() => closeDoc(doc.id)}
      closeLabel={`Close ${doc.title}`}
    >
      {doc.title}
    </TabItem>
  {/each}
</TabBar>
```

The tab button and the close button are siblings and share the tab's colors,
so they read as one tab. Knobs: `--tab-close-button-size` (circle, default
`1.25em`), `--tab-close-button-gap` (default `0.25em`),
`--tab-close-button-border-radius` (default `50%`),
`--tab-close-button-hover-bg` / `-active-bg` (a scrim mixed from the text
color by default, so it suits any tab color). A tab without `onclose`
renders exactly as before.

### Split Panes

```svelte
<SplitPane>
  {#snippet left()}
    <p>Left panel content</p>
  {/snippet}
  {#snippet right()}
    <p>Right panel content</p>
  {/snippet}
</SplitPane>
```

---

## Coloring text with `Text`

Most text needs no component at all — plain HTML inside `TextLayout` or a
`Container` is already styled. Reach for `Text` only when a **run of text needs a
tone** on the surface it already sits on.

### Color roles: surfaces, ingredients, and text

`--danger-fg` means foreground **on --danger-bg**. It does not mean red text.
The theme may choose white-on-red or pink-on-black; neither half alone describes
the intended danger text on an unrelated surface. Choose background/foreground
pairs together whenever establishing a surface. A border or semantic ingredient
is a different role and is not itself a surface pair.

| Intent                             | Use                                                |
| ---------------------------------- | -------------------------------------------------- |
| Filled danger control              | `<Button danger>Delete</Button>`                   |
| Filled status badge                | `<Tag success>Saved</Tag>`                         |
| Danger text on the current surface | `<Text danger>Could not save</Text>`               |
| Quieter supporting text            | `<Text muted>Updated yesterday</Text>`             |
| A custom text tint                 | `<Text color="#c6093b" amount="50%">Accent</Text>` |

Text's background partner is the existing local surface. It renders a span and
adds no background, padding, or new color context. Keep native semantics:
`<td><Text danger>Overdue</Text></td>` and
`<small><Text muted>Optional</Text></small>`. Do not reverse danger-bg/danger-fg
on a cell to get colored text. Keep intentional badges and heatmap surfaces paired.

Themes explicitly choose `--danger-color` as a mixing ingredient independently
of `--danger-bg` / `--danger-fg`. Define all three when changing the danger palette;
changing a surface pair alone does not redefine its text ingredient. This applies
to primary, secondary, info, success, warning and danger. Muted's ingredient is
computed from the local surface background.

Text also supports `bold` and `italic`, independently of its tone:

```svelte
<Text danger bold>Needs attention</Text>
<Text muted italic>Optional note</Text>
```

These are visual styles on a span, not semantic strong/emphasis markup. Use
`<strong>` or `<em>` when that meaning matters. `amount` without a color or tone
has no target and leaves the foreground inherited.

### Text tone properties (all seven slugs)

The slugs are `primary`, `secondary`, `info`, `success`, `warning`, `danger`, and
`muted`. Each follows the same component and shortcut convention:

| Property                  | Role                                                                    |
| ------------------------- | ----------------------------------------------------------------------- |
| `--slug-color`            | Mixing target; semantic ingredient, or resolved background for muted    |
| `--slug-text-amount`      | Percentage of target mixed into the foreground                          |
| `--slug-text-fg`          | Computed text foreground for this surface, including `--muted-text-fg`  |
| `--slug-text-fg-override` | Explicit result override that can inherit through nested color contexts |
| `--text-amount`           | Default target share when no slug-specific amount exists; fallback 50%  |

Defaults: semantic/custom text uses 50%; `--muted-text-amount` is 20%. At 0% the
foreground is unchanged, at 100% it reaches the target. Muted has its own explicit
default, so set `--muted-text-amount` to change it even if `--text-amount` is set.
`--muted-color` is recalculated at each color surface; use `--muted-color-override`
if a deliberate alternate target must travel across nested surfaces.

```svelte
<Container --danger-color="#c6093b" --danger-text-amount="35%">
  <Text danger>Uses this surface's --danger-text-fg</Text>
  <Text muted>Uses this surface's --muted-text-fg</Text>
  <Text danger amount="25%">Mixes explicitly at 25%</Text>
  <span style="color: var(--info-text-fg)">The plain-CSS equivalent</span>
</Container>
```

Prefer Text in application markup. The plain span shows the public CSS API for
places where a component is unsuitable. With no flag/color Text inherits. An
explicit `color` wins over flags; an explicit color or amount mixes from the
inherited foreground instead of reading the computed shortcut. Use one flag; if
multiple are supplied, priority is danger, warning, success, info, primary,
secondary, muted.

Derived properties resolve where they are declared, before inheritance. Set
ingredients and amounts on or above the surface that computes them. A plain
child's `--danger-text-amount` does not recalculate an already inherited
`--danger-text-fg`; use Text's `amount` prop there. A nested color surface computes
fresh shortcuts. Override `--danger-text-fg` locally for one context, or use
`--danger-text-fg-override` to carry an explicit result through nested contexts.
Avoid defining a derived output in terms of itself (a custom-property cycle).

Color mixing is a useful default, not a contrast guarantee. Check light, dark,
and nested surfaces. Muted reduces contrast intentionally; transparent backgrounds
need care because their token does not describe the composited backdrop.

### Heading colors

Headings use the same idea as Text: a **tint** of the foreground they inherit,
so they follow the surface they land on. A heading that paints its own
background names an **exact** pair instead. Full contract:
[docs/headings.md](https://github.com/thinkle/svelte-contain-css/blob/svelte5/docs/headings.md).

```css
:root {
  --heading-tint: var(--primary-color); /* library default */
  --heading-tint-amount: 60%;
  --heading-1-bg: var(--primary-bg);    /* filled h1: exact pair */
  --heading-1-fg: var(--primary-fg);
  --heading-2-tint: var(--danger-color);/* accent h2 */
}
```

- Each level resolves `--heading-N-*`, then `--heading-major-*`/`--heading-minor-*`,
  then `--heading-*`; the first step setting `fg` or `tint` wins, and `fg` beats
  `tint` within a step.
- `--heading-tint: currentColor` means untinted. `--heading-tint: transparent`
  at ~30% subdues on any surface.
- `--heading-tint-scale: 0` on a surface declines tints there. Use it on a
  surface whose background is the tint color: mixing cannot rescue that case.
- `Text` in a transparent heading uses the surface's tones; in a filled heading
  it is grounded on the heading's own fg/bg.

### Color families: exact colors keyed by what they sit on

Exact colors for text, links and headings are keyed by the **color family**
of the surface, never by component. Full contract:
[docs/color-families.md](https://github.com/thinkle/svelte-contain-css/blob/svelte5/docs/color-families.md).

- **Neutral ladder**: `background` (the page), `surface` (Container,
  Bar, Table, Form…), `surface-raised` (Card, Tile), `surface-sunken` (Sidebar,
  Card header/footer), `surface-overlay` (menus, Dialog), `inverse` (Tooltip).
  An unset tier steps off the one below it (raised and overlay lighter,
  sunken darker), so `--bg`/`--fg` alone gives a full ladder;
  `--surface-depth` scales the steps (`0` is flat). Themes pin tiers
  (`--surface-raised-bg`), not components (`--card-bg`).
- **`ground`**: exactly the surface an element sits on (MenuList).
- **Your own painted elements**: wrap them in `<Surface tier="…">` (or
  `colorRole`) instead of painting a background by hand, or nothing inside
  knows the color.
- **Reading colors**: every colored element (surface or control) publishes
  its resolved pair as `--current-bg` / `--current-fg`, inherited by its
  contents: color an icon with `var(--current-fg)`, mix a tint from
  `var(--current-bg)`. Read-only; set `--button-bg: var(--current-bg)` on a
  wrapper (never the element itself) to blend a button into its bar; write
  mixes on the element that paints them, not on `:root`.
- **Roles**: `primary`, `secondary`, … and app-defined ones. Apply one with
  `<Bar primary>` or `surfaceVars(role, prefix)` on the element or a context.
  A role given to a Card (`surfaceVars(role, "card")`) reaches its header and
  footer too; give them their own with the `card-header` / `card-footer`
  prefixes. An app-defined role needs its colors and pins where the role is
  applied: `style="--recipe-bg: …; --recipe-fg: …; --on-recipe-link-text-fg: …; {surfaceVars('recipe', 'card')}"`.
- **`control`**: quiet chrome (plain Button, Tag, inactive TabItem). Set
  `--control-bg/-fg`; `secondary` is an accent.
- **`field`**: text fields (Input, Select, TextArea). Fill and edge default
  to a step off the local surface and firm up on hover; `--field-*` knobs,
  `vars/underline-fields.css` preset. That preset also adds a focus underline: a
stronger rule that grows from the center of the field's bottom edge on
`:focus-visible` (over the resting rule) and retracts on blur, painted as a
background gradient by the field itself, so Input needs no wrapper and
`--field-bg` is untouched. The bottom border immediately takes the text color
to mark focus as the accent grows. This preset replaces the focus ring with
the underline and retains the outline in forced-colors mode. Knobs:
`--field-focus-underline-color` (default `--focus-color`, then `--primary-bg`),
`--field-focus-underline-height` (`2px`), `--field-focus-underline-transition`
(`250ms ease-out`) and `--field-focus-underline-origin` (`50%`; `0%` grows from
the left). `prefers-reduced-motion: reduce` shows the rule without animating.
Applies to Input, TextArea, Select (native and dropdown) and native text
fields; not to checkboxes, radios or ranges.
- **Pins**: `--on-<family>-<tone>-text-fg`, `--on-<family>-link-text-fg`,
  `--on-<family>-heading-<n|major|minor>-fg/-bg`, `--on-<family>-heading-fg`.
- **Unknown**: a surface with a component-level background (`bg` prop,
  `--tile-bg` on a wrapper, `--card-bg` in a theme) mixes, under every theme.

```css
:root {
  --on-background-heading-fg: var(--primary-bg); /* exact on the page and every tier above it */
  --on-background-link-text-fg: rgb(0, 51, 160);
  --on-primary-heading-fg: var(--primary-fg);   /* exact on primary */
  --on-primary-link-text-fg: var(--primary-fg);
}
```

```svelte
<Bar primary>…</Bar>                            <!-- primary family: on-primary pins -->
<div style={surfaceVars("primary", "tile")}><Tile>…</Tile></div>  <!-- same, as a context -->
<Bar bg="#323232" fg="#fff">…</Bar>             <!-- unknown: mixes -->
```

Do not set component-keyed colors (`--bar-link-fg`, `--card-heading-1-fg`):
they were removed. Do not set `--link-fg` in a theme: it lands on every
surface. Never write the private `--_<prefix>-role-*` / `--_<prefix>-on-*`
variables by hand; `surfaceVars()` does.

### A plain element that paints must declare it

**A plain element that paints its own background must declare it; use
`Surface`.** CSS can't read an ancestor's painted color, so a
`<div style="background: #fff">` (or a class that paints one) is invisible to
Contain: a TabBar, Text tone, heading or field inside it resolves against the
surface *outside* the div. A TabBar there shows a band of the page color.

`Surface` paints a tier or role through the color system and publishes
`--current-bg` / `--current-fg` and the family pins, and does nothing else. It
adds no padding, margin, border, shadow, `overflow` or `container-type`, so it
is a drop-in for the div: a sticky Table head inside it still sticks (Card's
`overflow-x: hidden` and Container's `overflow: auto` would stop that).

```svelte
<!-- ❌ Contain doesn't know this div is white: tabs inside show a gray band. -->
<div class="roster-shell" style="background: #fff">
  <TabBar items={tabs} bind:active />
  <Table sticky>…</Table>
</div>

<!-- ✅ The same box, declared. Pick the tier it is; themes recolor it. -->
<Surface tier="surface-raised" class="roster-shell">
  <TabBar items={tabs} bind:active />
  <Table sticky>…</Table>
</Surface>

<Surface colorRole="primary">…</Surface>   <!-- a role, built-in or app-defined -->
<Surface as="section" aria-labelledby="h">…</Surface>  <!-- any element -->
```

- `tier`: `background`, `surface` (default), `surface-raised`,
  `surface-sunken`, `surface-overlay`, `inverse`.
- `colorRole`: `primary`, `secondary`, `info`… or a role your app defines
  with `--<role>-bg` / `--<role>-fg`. (Not `role`, which is the ARIA
  attribute and still forwards.)
- `bg` / `fg` (`--paint-bg` / `--paint-fg`): an exact color. That makes it an
  unknown family, which mixes; prefer a tier.
- A Surface's colors are its own: a Surface nested in a `colorRole="primary"`
  Surface is its own tier, not primary.

Want padding or a shadow too? That's a `Container` or `Card`. Surface is for
the box you have already laid out.

### Mixing a filled surface

Background/foreground mixing is independent of Text mixing. Use
`--tag-bg-mix-color` / `--tag-bg-mix-amount` to tint Tag backgrounds, and the
corresponding `fg` properties for foregrounds. These follow component/variant
prefixes, with a bare `--bg-mix-amount` affecting every color-props component.
Defaults are 0%. Prefer a narrow prefix; check the resulting pair together.

---

## CSS Variable Reference

### Global Variables

These affect all components unless overridden:

| Variable          | Purpose                             | Default |
| ----------------- | ----------------------------------- | ------- |
| `--bg`            | Background color                    | -       |
| `--fg`            | Foreground/text color               | -       |
| `--primary-bg`    | Primary action background           | -       |
| `--primary-fg`    | Primary action foreground           | -       |
| `--secondary-bg`  | Secondary accent background         | -       |
| `--control-bg`    | Quiet chrome (plain Button, Tag)    | -       |
| `--surface-bg`    | Reading surface (ladder base)       | `--bg`  |
| `--padding`       | Default padding                     | -       |
| `--gap`           | Default gap/spacing                 | -       |
| `--gap-xs`        | Layout rhythm step (`--gap × 0.25`) | -       |
| `--gap-sm`        | Layout rhythm step (`--gap × 0.5`)  | -       |
| `--gap-md`        | Layout rhythm step (== `--gap`)     | -       |
| `--gap-lg`        | Layout rhythm step (`--gap × 1.5`)  | -       |
| `--gap-xl`        | Layout rhythm step (`--gap × 2`)    | -       |
| `--border-radius` | Default border radius               | -       |
| `--border-color`  | Default border color                | -       |
| `--border-width`  | Default border width                | `1px`   |
| `--font-family`   | Base font family                    | -       |
| `--font-size`     | Base font size                      | -       |
| `--line-width`    | Reading measure for text containers | `42rem` |

### Component-Specific Variables

Components cascade through category variables. For example, `Button`:

```
--button-bg → --control-bg
--button-fg → --control-fg → --fg
--button-padding → --control-padding → --padding
```

**Button:**

- `--button-bg`, `--button-fg`, `--button-padding`
- `--button-width` (default: `fit-content` -- a button is as wide as its label, even in a `Stack` or a grid; `width="100%"` for a full-width one, capped to fit its margins), `--button-height`
- `--button-hover-filter`, `--button-hover-transform`
- `--button-hover-bg`, `--button-hover-fg`: replace either half of the hover (any clickable takes its own prefix: `--tab-hover-*`, `--menu-item-hover-*`). A text-only hover, as many tab bars use, is `--tab-hover-bg: var(--tab-bg)` plus a stronger `--tab-hover-fg`.

**Dialog:**

- `--dialog-min-width`, `--dialog-max-width` (default: 400px, 800px)
- `--dialog-min-height`, `--dialog-max-height` (default: 300px, 800px)
- `--dialog-underlay-color` (backdrop color)
- `--dialog-underlay-filter` (backdrop blur, default: `blur(2px)`)

**Container:**

- `--container-height`, `--container-max-width` (default: 900px)
- `--container-width`, `--container-padding`, `--container-bg`

**Card:**

- `--card-width` (default: 420px), `--card-width-small` (250px in a narrow pane, 100% on a phone; setting it picks one size for both),
  `--card-height` (fixed-height cards only)

**Bar:**

- `--bar-height`, `--bar-min-height` (default: 3em), `--bar-justify`,
  `--bar-align`, `--bar-margin-block` (default: `0 1em`), `--bar-margin-inline`,
  `--bar-border-top`, `--bar-border-bottom`
  (`--bar-margin-top`/`--bar-margin-bottom` also still work, composed into
  `--bar-margin-block` if it isn't set directly — deprecated, prefer the
  `marginBlock` prop)

**TextLayout:**

- `--line-width` (the measure), `--text-layout-wide-width` (the box's cap, for
  figures; default 72rem), `--text-width` (the box), `--text-padding`
- `--text-layout-figure-margin-block` (space around figures in the flow)

**Form/FormItem:**

- `--form-label-width` (default: 12em)
- `--form-label-align`, `--form-label-justify`
- `--form-input-width`

See [css_variables.txt](https://github.com/thinkle/svelte-contain-css/blob/svelte5/css_variables.txt) for complete list.

---

## Svelte 5 Snippet Syntax

This library uses Svelte 5's snippet syntax for slots:

```svelte
<FormItem>
  {#snippet label()}
    <strong>Label Text</strong>
  {/snippet}
  <Input />
</FormItem>

<Button>
  Button Text
  {#snippet icon()}
    <span>🔥</span>
  {/snippet}
</Button>

<Tooltip block>
  <Button>Hover target</Button>
  {#snippet tooltip()}
    <p>Rich tooltip content</p>
  {/snippet}
</Tooltip>
```

---

## Accessibility Notes

Contain CSS components are built with accessibility in mind:

- **Dialog** uses native `<dialog>` with automatic focus trapping
- **Accordion** uses native `<details>` with keyboard support
- **Tooltip** uses native `popover` attribute
- **All interactive elements** have proper focus states via `:focus-visible`
- **Form components** maintain proper label associations
- **`aria-*` and `role`** pass through to the underlying element — see
  [Attributes, `class` and testing hooks](#attributes-class-and-testing-hooks)

Where a component renders a control you did not write, it takes a prop for that
control's accessible name. The defaults are generic on purpose; replace them
with what the action means in your app:

| Component | Prop | Default |
| --- | --- | --- |
| `Tag` | `closeLabel` | `"Remove"` |
| `Progress` | `progressLabel` | `"Progress"` |
| `SplitPane` | `resizerLabel` | `"Resize panes"` |
| `Sidebar` | `expandLabel` / `collapseLabel` | `"Expand sidebar"` / `"Collapse sidebar"` |

```svelte
<Tag onclose={() => drop(author)} closeLabel="Stop filtering by {author}">
  {author}
</Tag>
```

A screen-reader user hearing "Remove, button" five times in a row learns
nothing about which tag they are on.

Writing semantic HTML inside Contain components (real headings, real lists, real
table markup) is the other half of this — see [Text is HTML's job](#text-is-htmls-job).

---

## Migration from Svelte 4

If upgrading from a Svelte 4 project:

| Svelte 4                 | Svelte 5                                 |
| ------------------------ | ---------------------------------------- |
| `<slot />`               | `{@render children?.()}`                 |
| `<slot name="header" />` | `{@render header?.()}` with snippet prop |
| `on:click={handler}`     | `onclick={handler}`                      |
| `export let prop`        | `let { prop } = $props()`                |

Example transformation:

```svelte
<!-- Svelte 4 -->
<FormItem>
  <span slot="label">Username</span>
  <input type="text" />
</FormItem>

<!-- Svelte 5 -->
<FormItem>
  {#snippet label()}Username{/snippet}
  <input type="text" />
</FormItem>
```

---

## Quick Reference

### Decision cheat-sheet

- Whole route → `Page`
- Section of a page → `Container`
- One discrete item, notecard-sized → `Card`
- Section header with actions → `Bar`
- Two things side by side → `Inline`
- Things stacked vertically → `Stack`
- Prose → plain `<h2>` / `<p>` / `<ul>`; `Container`, `Card`, `Dialog` etc. already
  typeset them. Add `TextLayout` only for article-length runs
- A figure (table, demo, image) in an article → **inside** the `TextLayout`; it
  gets the wide column. Page chrome (bar, page grid) → outside
- Need a color → a semantic prop, or a variable on an ancestor. Not inline styles.

### Import Everything

```svelte
<script>
  import {
    // Controls
    Button, ButtonLink, CircleButton,
    Input, Select, Option,
    Checkbox, RadioButton, Toggle, Slider,
    TabItem,

    // Layout
    Container, Page, Row, Column, Columns,
    Inline, Stack, RowContainer, ColumnContainer,
    GridLayout, SplitPane, Sidebar,
    Bar, TabBar, MenuList,
    Form, FormItem, FormProvider, Fieldset,
    Accordion, Table, Tile, Hero,
    DataList, DataListItem,
    TextLayout, ResponsiveText,

    // Overlays
    Dialog, Tooltip, DropdownMenu,

    // Misc
    Card, Code, Progress, Tag, Text
  } from "contain-css-svelte";
</script>
```

### Essential CSS Variables

```css
:root {
  /* Base Colors */
  --bg: #ffffff;
  --fg: #333333;

  /* Semantic Colors */
  --primary-bg: #0066cc;
  --primary-fg: #ffffff;
  --secondary-bg: #c2185b;
  --secondary-fg: #ffffff;
  --control-bg: #f0f0f0; /* plain buttons, tags, inactive tabs */
  --control-fg: #222222;
  --danger-bg: #dc3545;
  --danger-fg: #ffffff;
  --success-bg: #28a745;
  --success-fg: #ffffff;
  --warning-bg: #ff9800;
  --warning-fg: #ffffff;
  --info-bg: #03a9f4;
  --info-fg: #ffffff;

  /* Spacing */
  --padding: 1rem;
  --gap: 0.5rem;

  /* Typography */
  --font-family: system-ui, sans-serif;
  --font-size: 16px;
  --line-width: 42rem;

  /* Borders */
  --border-radius: 4px;
  --border-color: #ddd;
}
```
