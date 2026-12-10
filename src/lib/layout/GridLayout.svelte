<script lang="ts">
  import { elementProps } from "$lib/util";

  export let card = false;
  export let tile = false;
  export let id = "";
  export let itemWidth: string | null = null;
  export let gap: string | null = null;
  export let padding: string | null = null;
  export let margin: string | null = null;
  export let marginBlock: string | null = null;
  export let marginInline: string | null = null;
  export let justifyItems: string | null = null;
  export let justifyContent: string | null = null;
  export let alignContent: string | null = null;
  let className = "";
  export { className as class };

  $: attributes = elementProps(
    { ...$$restProps, itemWidth, gap, padding, margin, justifyItems, justifyContent, alignContent, marginInline, marginBlock },
    "grid-layout",
    ["itemWidth", "gap", "padding", "margin", "justifyItems", "justifyContent", "alignContent", "marginInline", "marginBlock"],
  );
</script>

<div
  {...attributes}
  class={["grid-layout", className].filter(Boolean).join(" ")}
  class:card-grid={card}
  class:tile-grid={tile}
  {id}
>
  <slot />
</div>

<style lang="scss">
  @import "$lib/sass/_mixins.scss";
  .grid-layout {
    display: grid;
    /* Auto-fit collapses empty tracks so the visible run can center. */
    grid-template-columns: repeat(
      auto-fit,
      min(100%, var-with-fallbacks(--item-width, grid-layout, 250px))
    );
    gap: var-with-fallbacks(--gap, grid-layout, 8px);
    justify-content: var-with-fallbacks(
      --justify-content,
      grid-layout,
      var(--grid-justify-content, var(--grid-place-content, center))
    );
    align-content: var-with-fallbacks(
      --align-content,
      grid-layout,
      var(--grid-place-content, center)
    );
    justify-items: var-with-fallbacks(--justify-items, grid-layout, stretch);
    @include box-props(grid-layout);
    margin: var(--grid-layout-margin, 0);
    margin-inline: var(--grid-layout-margin-inline, var(--grid-layout-margin, 0));
    margin-block: var(--grid-layout-margin-block, var(--grid-layout-margin, 0));
  }

  .grid-layout :global(.grid-full-row) {
    grid-column: 1 / -1;

    justify-self: var-with-fallbacks(--justify, grid-row, stretch);

    max-width: none;
    margin-inline: 0;
  }

  .card-grid {
    --item-width: var(--card-width, 400px);
  }
  .tile-grid {
    /* Has to be the width a Tile actually defaults to, not a round number near
       it. Tile says `calc(var(--space-lg) * 24)`, which is 192px; this said
       200px, so every tile sat 4px inside its own track and a full-width row
       did not line up with the tiles under it. */
    --item-width: var(--tile-width, calc(var(--space-lg) * 24));

    /* The track now matches `--item-width`, so this only bites when a Tile is
       narrower than the track it was handed -- a `--tile-width` set smaller than
       the grid's item width, say. */
    --justify-items: center;
  }

  /* Small tier (see $small-max). Tile tracks follow the tile's own small
     width -- same precedence, same default -- or a phone gets 160px tiles in
     192px tracks, one to a row. (Card tracks are already capped at 100% of
     the grid by the `min()` above.) */
  @include when-small {
    .tile-grid {
      --item-width: var(
        --tile-width-small,
        var(--tile-width, calc(var(--space-lg, 8px) * 20))
      );
    }
    .grid-layout {
      --_grid-gap: var(
        --grid-layout-gap-small,
        #{var-with-fallbacks(--gap, grid-layout, 8px)}
      );
      gap: var(--_grid-gap);
      /* The grid's own side padding goes in the small tier: on a phone it
         stacks on its container's padding (and Card's margin) and the run
         ends up well inside the screen. Block padding stays. A padding you
         set is kept; --grid-layout-padding-small picks one for this tier. */
      padding: var(
        --grid-layout-padding-small,
        var(--grid-layout-padding, var(--padding, 4px) 0)
      );
    }
    /* When only one track fits, it takes the whole row. A 250px item in a
       358px phone column got one 250px track, centered, with 54px of nothing
       either side -- a form panel squeezed into two thirds of the screen.
       The clamp is a switch: when two items and a gap don't fit
       (2W + gap > 100%) the middle term is huge and the track is 100%;
       when they do, it's negative and the track stays W. So multi-column
       grids keep their item width exactly; only the lone column fills.
       Tile grids keep their own sizing: a tile is a fixed shape. */
    .grid-layout:not(.tile-grid) {
      --_grid-item: #{var-with-fallbacks(--item-width, grid-layout, 250px)};
      grid-template-columns: repeat(
        auto-fit,
        min(
          100%,
          clamp(
            var(--_grid-item),
            (2 * var(--_grid-item) + var(--_grid-gap) - 100%) * 9999,
            100%
          )
        )
      );
    }
  }
</style>
