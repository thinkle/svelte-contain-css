<script context="module" lang="ts">
  import { surfaceVars } from "$lib/surfaceVars";

  export type SurfaceTier =
    | "background"
    | "surface"
    | "surface-raised"
    | "surface-sunken"
    | "surface-overlay"
    | "inverse";

  const roleReset = surfaceVars("none", "paint")
    .split(";")
    .filter(Boolean)
    .map((declaration) => `${declaration.split(":")[0].trim()}: initial;`)
    .join(" ");
</script>

<script lang="ts">
  import { elementProps } from "$lib/util";
  import { COLOR_VARS } from "$lib/styleProps";

  export let tier: SurfaceTier = "surface";
  export let colorRole: string | null = null;
  export let as = "div";
  export let bg: string | null = null;
  export let fg: string | null = null;
  export let bgMixColor: string | null = null;
  export let bgMixAmount: string | null = null;
  export let fgMixColor: string | null = null;
  export let fgMixAmount: string | null = null;

  // Each Surface resolves its own color family. Callers can pin either
  // channel with props, component CSS variables, or inline style.
  $: ({ class: className = "", ...rest } = $$restProps);
  $: ownVars = [
    bg == null && rest["--paint-bg"] == null ? "--paint-bg: initial;" : "",
    fg == null && rest["--paint-fg"] == null ? "--paint-fg: initial;" : "",
    colorRole ? surfaceVars(colorRole, "paint") : roleReset,
  ].join(" ");
  $: attrs = elementProps(
    { ...rest, bg, fg, bgMixColor, bgMixAmount, fgMixColor, fgMixAmount },
    "paint",
    COLOR_VARS,
    ownVars,
  );
</script>

<svelte:element
  this={as}
  class="paint {className}"
  class:tier-background={tier === "background"}
  class:tier-surface={tier === "surface"}
  class:tier-surface-raised={tier === "surface-raised"}
  class:tier-surface-sunken={tier === "surface-sunken"}
  class:tier-surface-overlay={tier === "surface-overlay"}
  class:tier-inverse={tier === "inverse"}
  {...attrs}
>
  <slot />
</svelte:element>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  // Paint only so sticky positioning, intrinsic sizing and layout keep
  // behaving as they would on the rendered element.
  .paint {
    @include heading-color-rebase;
  }

  @each $tier in background, surface, surface-raised, surface-sunken, surface-overlay, inverse {
    .paint.tier-#{$tier} {
      @include color-props(paint, $tier);
      @include heading-color-rebase;
    }
  }
</style>
