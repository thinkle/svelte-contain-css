<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import type { HeroStyleProps } from "$lib/types";
  import { injectVars } from "$lib/util";
  import { surfaceVars } from "$lib/surfaceVars";

  interface $$Props extends HTMLAttributes<HTMLDivElement>, HeroStyleProps {
    center?: boolean;
    primary?: boolean;
    secondary?: boolean;
  }

  export let bg: string | null = null;
  export let fg: string | null = null;
  export let padding: string | null = null;
  export let width: string | null = null;
  export let height: string | null = null;
  export let headingFg: string | null = null;
  export let headingBg: string | null = null;
  export let center = true;
  export let primary = false;
  export let secondary = false;
  export let style: string | null = "";
  let className: string | null = "";
  export { className as class };

  $: role = primary ? "primary" : secondary ? "secondary" : null;
  // Explicit instance colors take precedence over the selected family's pins.
  $: heading = [
    headingFg != null && `--hero-heading-fg-override: ${headingFg}; --body-heading-fg-override: ${headingFg};`,
    headingBg != null && `--hero-heading-bg-override: ${headingBg}; --body-heading-bg-override: ${headingBg};`,
  ].filter(Boolean).join(" ");
  $: css = [
    role ? surfaceVars(role, "hero") : "",
    heading,
    injectVars({ bg, fg, padding, width, height }, "hero", [
      "bg", "fg", "padding", "width", "height",
    ]),
    style,
  ].join(" ");
</script>

<div
  {...$$restProps}
  class="hero {className ?? ''}"
  style={css}
  style:--text-align={center ? "var(--hero-text-align, center)" : "var(--hero-text-align, start)"}
>
  <slot />
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";
  .hero {
    --hero-font-size: calc(var(--font-size) * 2);
    --hero-first-letter-fg: var(--hero-fg, var(--_hero-role-fg, var(--surface-fg, var(--fg))));
    @include color-props(hero, surface, container);
    @include typography-container-props(hero, surface, container);

    display: grid;
    place-content: center;
    width: var(--hero-width, 100%);
    max-width: var(--hero-width, 100%);
    height: var(--hero-height, 100vh);
    /* Small-viewport units where supported: on a phone, 100vh is the height
       with the browser's toolbars *hidden*, so a full-height hero's content
       sits partly under them on first load. */
    height: var(--hero-height, 100svh);
    /* Without inline padding, centered hero text runs right to the screen's
       edges the moment the viewport is narrower than its longest line. */
    padding: var(--hero-padding, var(--padding, 1rem));
    padding-inline: var(--hero-padding-inline, var(--hero-padding, var(--padding, 1rem)));
    /* Lets hero content size itself to the hero (cqi units, @container)
       rather than to the viewport. */
    container-type: inline-size;
    /* font-size: var(--hero-font-size, 2rem); */
    box-sizing: border-box;
  }

  /* Fade the content, not the hero itself: fading the whole block makes its
     background flash in over the page on every load. */
  .hero > :global(*) {
    animation-name: fade-in;
    animation-duration: var(--hero-animation-duration, 1s);
    animation-timing-function: var(
      --hero-animation-timing-function,
      ease-in-out
    );
  }

  @media (prefers-reduced-motion: reduce) {
    .hero > :global(*) {
      animation: none;
    }
  }

  @keyframes fade-in {
    0% {
      filter: blur(3px);
      opacity: 0;
    }
    100% {
      filter: blur(0);
      opacity: 1;
    }
  }
</style>
