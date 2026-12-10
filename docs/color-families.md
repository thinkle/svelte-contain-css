# Color families

ContainCSS derives neutral surfaces from `--bg` and `--fg`. A theme can
use those two variables alone, or set the reading surface separately
with `--surface-bg` and `--surface-fg`.

| Tier | Variables | Typical use |
| --- | --- | --- |
| Background | `--background-bg`, `--background-fg` | Page frame |
| Surface | `--surface-bg`, `--surface-fg` | Reading areas and containers |
| Raised | `--surface-raised-bg`, `--surface-raised-fg` | Cards and tiles |
| Sunken | `--surface-sunken-bg`, `--surface-sunken-fg` | Sidebars |
| Overlay | `--surface-overlay-bg`, `--surface-overlay-fg` | Menus and dialogs |
| Inverse | `--inverse-bg`, `--inverse-fg` | Tooltips |

Raised and overlay surfaces step lighter. Sunken surfaces step darker,
except near black, where they step lighter to stay distinct. Use
`--surface-depth: 0` to flatten the derived tiers. A tier's explicit
`-bg` and `-fg` values take precedence over derived colors.

## Paint a surface

`Surface` applies its color family without adding layout, padding, or
scrolling. It renders a `div` by default and lets you choose a native
element with `as`.

```svelte
<script>
  import { Surface } from "contain-css-svelte";
  import "contain-css-svelte/vars/defaults.css";
</script>

<Surface as="section" tier="surface-raised" aria-label="Activity">
  <p>Recent activity</p>
</Surface>

<Surface colorRole="primary">
  <p>A primary surface</p>
</Surface>
```

`colorRole` accepts built-in roles such as `primary` and `danger`, and
roles your app defines with its own paired variables. `bg` and `fg`
override the pair on one component. The public `--current-bg` and
`--current-fg` variables expose the resolved pair to descendants.

## Color roles and contrast

Set `--primary-color` or `--secondary-color` to change an accent. The
default role fills follow those colors and derive contrasting text.
Set either role's `-bg` or `-fg` explicitly to pin it.

The `surfaceVars` helper applies any role to a family-aware component
inside a subtree. Its second argument is the component's CSS prefix.

```svelte
<script>
  import { Card, surfaceVars } from "contain-css-svelte";
</script>

<div style={surfaceVars("info", "card")}>
  <Card>Information</Card>
</div>
```

Themes can pin links, text tones, and heading colors for a family.
For example, `--on-surface-raised-link-text-fg` applies to a raised
surface, while `--on-primary-heading-major-fg` applies to the major
headings on a primary surface. When there is no matching pin, ContainCSS
mixes the local text color with its accent.

Color mix variables adjust channels independently. For example,
`--button-bg-mix-color` and `--button-bg-mix-amount` tint the button's
fill, including the base used for interaction states, while leaving its
text unchanged.

## Fields and theme add-ons

Fields derive their fill and border from the surface around them.
Use `--field-bg` and `--field-fg` for an exact pair,
`--field-lighten` for a lighter fill, or `--field-edge-amount` for a
stronger default border. Load `vars/underline-fields.css` to use bottom
rules instead. `vars/underlined-tabs.css` gives the tab strip a
sliding underline.

Quiet is a complete theme. Calm is included in `defaults.css` and
sets the base shadows, borders, and heading scale. Flat and Layered
change depth and elevation and can be loaded after a theme. Light is
the indigo-tinted palette, with `--neutral-tint` available when the
page and the primary accent should use different hues.

Try the custom editor at `/theming` and compare built-in options at
`/review` in the docs site.
