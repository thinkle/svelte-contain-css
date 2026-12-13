---
title: "Contain the madness: one recipe page, three ways"
status: DRAFT for Tom to edit
---

# Contain the madness: one recipe page, three ways

**Contain gives you real components you can name, plus a clean way to tweak them without falling back on utility classes.** That's the pitch. I'm the one who maintains it, so I'm biased, and I wanted to see whether the pitch survives a fair test instead of just repeating it.

Some background. I taught English for a long time before I taught computer science, and I still read code the way I used to read student essays: can I tell what each part is *for*? When I see `<div class="d-flex flex-wrap gap-1 mb-3">` I can decode it, but I'm decoding. When I see `<Inline gap="4px">` I'm reading.

So here's the experiment. One recipe page (tomato basil pasta, because my kids will actually eat it), built three times with identical content: once in Bootstrap 5.3, once in Tailwind 4, once in Contain. Then three changes made to each: a "featured" variant, ingredient highlighting tied to the current step, and dark mode. Everything is in this folder, runnable, with the diffs.

I'll say this up front: **Contain did not win everywhere, and in one place it lost badly.** I'm not going to bury that.

## The page

Title, description, tags, yield and times, ingredients with a "For the sauce" subgroup, numbered steps, a notes box. I aimed for the same finished look in all three, and I mostly got there. Bootstrap and Tailwind came out close twins. Contain's came out a bit plainer: my stat boxes and notes box look less finished than theirs, and I'll come back to why.

Here's the tag row in each, written the way each one's docs recommend:

```html
<!-- Bootstrap -->
<div class="d-flex flex-wrap gap-1 mb-3">
  <span class="badge rounded-pill text-bg-secondary">vegetarian</span>
  <span class="badge rounded-pill text-bg-secondary">weeknight</span>
</div>

<!-- Tailwind -->
<div class="mt-3 mb-3 flex flex-wrap gap-1">
  <span class="rounded-full bg-slate-600 px-2.5 py-1 text-xs font-bold text-white">vegetarian</span>
  <span class="rounded-full bg-slate-600 px-2.5 py-1 text-xs font-bold text-white">weeknight</span>
</div>
```

```svelte
<!-- Contain -->
<Inline gap="4px">
  <Tag>vegetarian</Tag>
  <Tag>weeknight</Tag>
</Inline>
```

And the ingredient column, same idea:

```html
<!-- Bootstrap -->
<h3 class="h6 text-uppercase text-body-secondary">For the sauce</h3>
<ul class="list-group list-group-flush">
  <li class="list-group-item px-0">2 tbsp olive oil</li>

<!-- Tailwind -->
<h3 class="text-base font-medium uppercase text-slate-600">For the sauce</h3>
<ul class="divide-y divide-slate-200">
  <li class="py-2">2 tbsp olive oil</li>
```

```svelte
<!-- Contain -->
<h3>For the sauce</h3>
<ul>
  <li>2 tbsp olive oil</li>
```

Contain's plain-HTML-looking version is real: headings, lists and paragraphs are styled by the layout components around them, so there's nothing to add.

### The numbers, base page

| | Bootstrap | Tailwind | Contain |
|---|---|---|---|
| Class tokens in markup | 103 | 134 | 0 |
| Markup size (no script/style) | 3,573 B | 3,545 B | 2,105 B |
| Shipped CSS, raw / gzip | 232 KB / 30.8 KB | 10.5 KB / 2.9 KB | 331 KB / 28.0 KB |
| Shipped JS, raw / gzip | none | none | 475 KB / 124 KB |

Readable markup is the part of the pitch that holds up. Zero class tokens and about 40% fewer bytes of markup than the other two. I'll defend that all day.

The shipped-weight rows are where I have to be honest. Two caveats first. Bootstrap's number is the full stylesheet; I didn't purge it, and a purged build would be much smaller. Tailwind's number is already purged because that's how Tailwind works. But even with that, **Contain's CSS is about 30 times Tailwind's** and it ships a 475 KB JS bundle (124 KB gzipped) because it's Svelte components, so Bootstrap and Tailwind pages get a fully static page and Contain doesn't. I didn't dig into where all of that JS comes from. And if you import from the package's front door (`import { Card } from "contain-css-svelte"`) instead of component by component, the CSS balloons to 1.5 MB raw / 128 KB gzipped, because every component's styles come along. The numbers above use deep imports, which is something I should make easier and document better.

## The tweak test

This is where it matters. Anyone can make a first page. The question is what happens on Tuesday when someone says "can we make that one green?"

### 1. A featured variant

Same card, green accent: border, title, tags.

**Bootstrap** changed six lines, swapping classes: `border-success border-2` on the card, `text-success` on the title, and `text-bg-secondary` becomes `text-bg-success` four times.

**Tailwind** also changed six lines: `border-emerald-600`, `text-emerald-700`, and `bg-slate-600` becomes `bg-emerald-600` four times.

**Contain** changed five lines:

```svelte
<Card width="100%" style="--primary-color: seagreen; --primary-bg: seagreen; --heading-tint: seagreen; border: 2px solid var(--primary-color)">
  ...
  <Tag primary>vegetarian</Tag>
```

That looks tidy, and the headings recolor for free, which neither of the others gives you. But it's not the clean win I wanted. My first attempt set only `--primary-color: seagreen`, which is what I expected to work, and nothing happened to the tags or headings. The defaults file derives `--primary-bg` and `--heading-tint` from `--primary-color` at `:root`, so changing it on a card doesn't flow down. I had to learn there were three variables. Once I knew, it's one line. Before I knew, it was a trip into the source. That's a real cost, and it's a docs-and-defaults problem I should fix.

Verdict: **tie on line count, slight loss on discoverability.** If you count only the finished diff, Contain is fine. If you count the time to find it, Bootstrap and Tailwind won.

### 2. Highlight the ingredients used in the current step

Click a step; the ingredients it uses get emphasized. This one needs a little state in every framework.

**Bootstrap**: `data-steps` on ingredients, `data-step` on steps, and a 12-line script that toggles `active`, `bg-warning-subtle` and `fw-semibold`. +26 / −14 lines.

**Tailwind**: the same attributes and script, but the script toggles a `data-active` attribute and the styling lives in `data-active:bg-amber-100 data-active:font-semibold` classes repeated on every ingredient. +23 / −14.

**Contain**:

```svelte
let current = $state(0);
const used = (...steps) => steps.includes(current);
...
<li class:used={used(3, 4)}>12 oz spaghetti</li>
...
<style>
  li.used { font-weight: 600; background: color-mix(in srgb, var(--warning-color) 30%, transparent); }
</style>
```

+31 / −15. It's the biggest diff of the three, because I wrote a `<style>` block and handlers by hand. Contain doesn't have a concept of "highlighted list item" so I'm writing CSS, just like anywhere else. What I'll claim is that the Svelte state is easier to read than DOM-poking, but that's Svelte, not Contain, and Bootstrap and Tailwind could use Svelte too. **This one is a wash, and if anything Contain loses on size.**

### 3. Dark mode

**Bootstrap**: four lines, one script that sets `data-bs-theme` from the media query. This was nicer than I expected. Because 5.3 builds on theme-aware variables, `bg-body-tertiary`, `text-body-secondary` and the alert all flipped correctly with no per-element work. If I'm being fair, Bootstrap is close to Contain here.

**Tailwind**: +27 / −27 lines. Every colored element needs a `dark:` partner: `dark:bg-slate-800`, `dark:text-slate-400`, `dark:border-slate-700`, and so on, repeated across the stat boxes. The page works, and it looks good, but this is the madness I'd like to contain.

**Contain**: one line.

```js
import "contain-css-svelte/themes/lightordark.css";
```

That's the clearest win in the whole exercise. Colors are variables, so a theme swap re-colors every component without touching the markup. It follows the system setting by default. Two caveats: the result is a bit muddier than Tailwind's hand-tuned dark palette (the card comes out a brownish gray in my screenshots), and the light variant of that theme shifted my page background to a faint pink. I didn't tune either; you can.

Tweak totals, lines changed (added/removed):

| | Bootstrap | Tailwind | Contain |
|---|---|---|---|
| 1. Featured | 6 / 6 | 6 / 6 | 5 / 5 |
| 2. Highlighting | 26 / 14 | 23 / 14 | 31 / 15 |
| 3. Dark mode | 4 / 0 | 27 / 27 | 1 / 0 |

Final markup after all three: Bootstrap 111 class tokens, 4,064 B. Tailwind 198 class tokens, 5,386 B. Contain 14 `class:` directives, 3,093 B. Markup grew by about 14% in Bootstrap, 52% in Tailwind and 47% in Contain (most of Contain's growth is the highlighting). So on growth, Contain looks like Tailwind; it just starts from a smaller base.

## Contain's weak spots

- **Weight.** Covered above, and it's the big one. If your page is a mostly static recipe, shipping a JS framework and 330 KB of CSS to match what 12 KB of Tailwind does is hard to defend.
- **Layout fiddliness.** I spent more time on Contain's two-column layout than on the other two combined. `ColumnContainer` centers its content by default, takes sizes in fixed widths, and wouldn't stack on a phone until I switched from percentages to pixels. Bootstrap's `col-md-5` and Tailwind's `md:grid-cols-[5fr_7fr]` did what I meant on the first try. I might be holding Contain wrong, but a library shouldn't have to be held a particular way.
- **Defaults I didn't choose.** Headings are tinted indigo, the warning notes box is a loud amber, stat boxes are bare. All fixable, but my result looks less finished out of the box than the other two.
- **Svelte-only.** Bootstrap and Tailwind work anywhere that emits HTML. Contain needs Svelte (and the version that matters for new work is the Svelte 5 one).
- **Discoverability.** The `--primary-color` story above.

## So does the case hold?

Part of it does. The claim that the **markup stays readable** holds: components with names, no class soup, about 40% less markup. The claim that **global tweaks are cheap** holds: dark mode is one line, and recoloring a variant is five. But "without falling back on utility classes" is easier to say than to prove. For a local, behavioral change like the highlighting, I ended up writing a style block and some handlers like anyone else, and for a one-off recolor I needed to know which three variables to set.

And the thing the pitch doesn't mention is cost. If I were building a content site where shipped bytes matter, I'd reach for Tailwind. If I wanted a lot of components fast and a theme I could flip globally, in an app that's already Svelte, Contain is a reasonable bet. Those are different jobs, and I should say so more often.

*Contain the madness.* Not all of it, apparently. But some.

## Screenshots

All three at desktop and phone width, light and dark, are in `screenshots/` (for example `screenshots/contain-desktop-dark.png`). The `*-step3-*` shots show the highlighting after clicking step 3.

| | Bootstrap | Tailwind | Contain |
|---|---|---|---|
| Desktop, dark | ![](screenshots/bootstrap-desktop-dark.png) | ![](screenshots/tailwind-desktop-dark.png) | ![](screenshots/contain-desktop-dark.png) |
| Phone, light | ![](screenshots/bootstrap-phone-light.png) | ![](screenshots/tailwind-phone-light.png) | ![](screenshots/contain-phone-light.png) |
