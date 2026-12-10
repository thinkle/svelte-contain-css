<script lang="ts">
  export let sticky = false;
  export let stickyColumns = 0;
  export let column_widths: number[] | null = null;

  let measuredColumns: number[] = [];
  let columnCount = 0;
  let tableWidth: number | null = null;
  $: columns = measuredColumns.length ? measuredColumns : column_widths ?? [];

  // A sticky thead loses its collapsed borders, so the visible header is a
  // separate table. The body's collapsed copy still participates in the same
  // column layout as the real rows. The ruler has one empty cell per column.
  function visitCells(
    table: HTMLTableElement,
    visit?: (cell: HTMLTableCellElement, column: number) => void,
  ): number {
    let group: Element | null = null;
    let occupiedUntil: number[] = [];
    let count = 0;

    const rows = Array.from(table.rows);
    for (const [rowIndex, row] of rows.entries()) {
      if (row.parentElement !== group) {
        group = row.parentElement;
        occupiedUntil = [];
      }
      if (group?.classList.contains("column-ruler")) continue;

      let column = 0;
      for (const cell of Array.from(row.cells)) {
        while ((occupiedUntil[column] ?? 0) > rowIndex) column++;
        const end = column + cell.colSpan;
        const endRow = cell.rowSpan ? rowIndex + cell.rowSpan : Infinity;
        for (let index = column; index < end; index++) {
          occupiedUntil[index] = Math.max(occupiedUntil[index] ?? 0, endRow);
        }
        visit?.(cell, column);
        column = end;
      }
      count = Math.max(count, column);
    }
    return count;
  }

  function freezeColumns(table: HTMLTableElement, offsets: number[]) {
    visitCells(table, (cell, column) => {
      const end = column + cell.colSpan;
      if (end > offsets.length) {
        if (cell.hasAttribute("data-contain-frozen")) {
          cell.removeAttribute("data-contain-frozen");
          cell.style.removeProperty("--_frozen-left");
        }
        return;
      }

      const edges = [column === 0 && "first", end === offsets.length && "edge"]
        .filter(Boolean)
        .join(" ");
      if (cell.getAttribute("data-contain-frozen") !== edges) {
        cell.setAttribute("data-contain-frozen", edges);
      }
      const offset = `${offsets[column]}px`;
      if (cell.style.getPropertyValue("--_frozen-left") !== offset) {
        cell.style.setProperty("--_frozen-left", offset);
      }
    });
  }

  function markMeasurementHeader(head: HTMLTableElement, body: HTMLTableElement) {
    for (const section of Array.from(body.querySelectorAll(":scope > thead"))) {
      section.setAttribute("inert", "");
      section.setAttribute("aria-hidden", "true");
    }

    // Older slot content may contain bare rows. Svelte owns these nodes, so
    // keep them in place and collapse only the leading copy of the header.
    const bareHeadCount = Array.from(head.children).filter(
      (child) => child.tagName === "TR",
    ).length;
    const bareBodyRows = Array.from(body.children).filter(
      (child) => child.tagName === "TR",
    );
    bareBodyRows.forEach((row, index) => {
      if (index < bareHeadCount) {
        row.setAttribute("data-contain-implicit-table-head", "");
        row.setAttribute("inert", "");
        row.setAttribute("aria-hidden", "true");
      } else if (row.hasAttribute("data-contain-implicit-table-head")) {
        row.removeAttribute("data-contain-implicit-table-head");
        row.removeAttribute("inert");
        row.removeAttribute("aria-hidden");
      }
    });
  }

  // DOM geometry is reported in visual pixels. Columns are assigned in layout
  // pixels so transformed containers, such as scaled previews, still align.
  function layoutScale(table: HTMLTableElement): number {
    return table.getBoundingClientRect().width / table.offsetWidth || 1;
  }

  function fitWidths(widths: number[], tableWidth: number): number[] {
    const total = widths.reduce((sum, width) => sum + width, 0);
    // Collapsed borders can be counted by the cells on either side.
    const adjustment = (total - tableWidth) / widths.length;
    return widths.map((width) => Math.max(0, width - adjustment));
  }

  function connectStickyTable(root: HTMLElement, frozenCount: number) {
    const headStrip = root.querySelector<HTMLDivElement>(":scope > .table-head-sticky > .table-head-strip")!;
    const bodyStrip = root.querySelector<HTMLDivElement>(":scope > .table-body-strip")!;
    const head = headStrip.querySelector<HTMLTableElement>(":scope > table")!;
    const body = bodyStrip.querySelector<HTMLTableElement>(":scope > table")!;
    let frame = 0;
    let scrollFrame = 0;
    let scrollEcho: HTMLElement | null = null;
    let observedCells: HTMLTableCellElement[] = [];
    let overhang = 0;
    let corrections = 0;
    let lastBodyWidth = 0;
    let lastWidths: number[] = [];
    let hadFrozenColumns = false;

    function scheduleMeasure() {
      if (!frame) frame = requestAnimationFrame(measure);
    }

    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleMeasure);

    function observeRuler(cells: HTMLTableCellElement[]) {
      if (
        cells.length === observedCells.length &&
        cells.every((cell, index) => cell === observedCells[index])
      ) {
        return;
      }

      resizeObserver?.disconnect();
      resizeObserver?.observe(body);
      for (const cell of cells) resizeObserver?.observe(cell);
      observedCells = cells;
    }

    function applyFrozenColumns(offsets: number[]) {
      if (!offsets.length && !hadFrozenColumns) return;
      freezeColumns(head, offsets);
      freezeColumns(body, offsets);
      hadFrozenColumns = offsets.length > 0;
    }

    function measure() {
      frame = 0;
      const count = visitCells(body);
      if (count !== columnCount) {
        columnCount = count;
        corrections = 0;
        if (count) {
          scheduleMeasure();
          return;
        }
      }

      const cells = Array.from(
        body.querySelector<HTMLTableRowElement>(":scope > .column-ruler > tr")?.cells ?? [],
      );
      observeRuler(cells);
      const width = body.offsetWidth;
      if (!width || !cells.length) {
        tableWidth = null;
        measuredColumns = [];
        applyFrozenColumns([]);
        return;
      }

      const scale = layoutScale(body);
      const widths = cells.map((cell) => cell.getBoundingClientRect().width / scale);
      const changed =
        width !== lastBodyWidth ||
        widths.length !== lastWidths.length ||
        widths.some((value, index) => Math.abs(value - lastWidths[index]) >= 0.05);

      if (changed) {
        corrections = 0;
        lastBodyWidth = width;
        lastWidths = widths;
      } else if (tableWidth !== null && corrections < 4) {
        const delta =
          (head.getBoundingClientRect().width - body.getBoundingClientRect().width) / scale;
        if (Math.abs(delta) >= 0.5) {
          // The fixed-layout header can add its outer borders to the width
          // assigned to its columns. Correct against the rendered body edge.
          overhang += delta;
          corrections++;
        }
      }

      const nextWidth = Math.max(0, width - overhang);
      const nextColumns = fitWidths(widths, nextWidth);
      if (
        nextWidth !== tableWidth ||
        nextColumns.length !== measuredColumns.length ||
        nextColumns.some((value, index) => Math.abs(value - measuredColumns[index]) >= 0.05)
      ) {
        tableWidth = nextWidth;
        measuredColumns = nextColumns;
        scheduleMeasure();
      }

      let left = 0;
      const offsets = nextColumns
        .slice(0, Math.max(0, Math.floor(frozenCount)))
        .map((width) => {
          const offset = left;
          left += width;
          return offset;
        });
      applyFrozenColumns(offsets);
    }

    function syncScroll(from: HTMLElement, to: HTMLElement) {
      if (scrollEcho === from || Math.abs(from.scrollLeft - to.scrollLeft) < 0.5) return;
      scrollEcho = to;
      to.scrollLeft = from.scrollLeft;
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        scrollEcho = null;
      });
    }

    const syncFromHead = () => syncScroll(headStrip, bodyStrip);
    const syncFromBody = () => syncScroll(bodyStrip, headStrip);
    headStrip.addEventListener("scroll", syncFromHead);
    bodyStrip.addEventListener("scroll", syncFromBody);

    // A table-only resize observer misses reorders that preserve total width.
    // Observe the ruler cells and also watch slot markup for new rows/columns.
    const onRowsChanged = () => {
      markMeasurementHeader(head, body);
      scheduleMeasure();
    };
    const mutationObserver = typeof MutationObserver === "undefined"
      ? null
      : new MutationObserver(onRowsChanged);
    const mutationOptions = {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["colspan", "rowspan"],
    };
    mutationObserver?.observe(head, mutationOptions);
    mutationObserver?.observe(body, mutationOptions);
    resizeObserver?.observe(body);
    window.addEventListener("resize", scheduleMeasure);
    onRowsChanged();

    return {
      update(nextCount: number) {
        frozenCount = nextCount;
        scheduleMeasure();
      },
      destroy() {
        window.removeEventListener("resize", scheduleMeasure);
        headStrip.removeEventListener("scroll", syncFromHead);
        bodyStrip.removeEventListener("scroll", syncFromBody);
        resizeObserver?.disconnect();
        mutationObserver?.disconnect();
        cancelAnimationFrame(frame);
        cancelAnimationFrame(scrollFrame);
        measuredColumns = [];
        tableWidth = null;
        columnCount = 0;
      },
    };
  }
</script>

{#if sticky && $$slots.thead}
  <div class="scrolling-table" use:connectStickyTable={stickyColumns}>
    <div class="table-head-sticky">
      <div class="table-head-strip">
        <table
          class="fixed-table-head"
          style:width={tableWidth === null ? null : `${tableWidth}px`}
        >
          {#if columns.length}
            <colgroup>
              {#each columns as width}
                <col style:width={`${width}px`} />
              {/each}
            </colgroup>
          {/if}
          <slot name="thead" />
        </table>
      </div>
    </div>
    <div class="table-body-strip">
      <table class="scrolling-table-body">
        {#if column_widths?.length}
          <colgroup>
            {#each column_widths as width}
              <col style:width={`${width}px`} />
            {/each}
          </colgroup>
        {/if}
        <slot name="thead" />
        <slot name="tbody" />
        <slot />
        {#if columnCount}
          <tbody class="column-ruler" aria-hidden="true">
            <tr>
              {#each { length: columnCount } as _}
                <td></td>
              {/each}
            </tr>
          </tbody>
        {/if}
      </table>
    </div>
  </div>
{:else if sticky}
  <div class="table-container">
    <div class="veil"></div>
    <table class="sticky">
      <slot name="tbody" />
      <slot />
    </table>
  </div>
{:else}
  <div class="table-scroll">
    <table>
      <slot name="thead" />
      <slot name="tbody" />
      <slot />
    </table>
  </div>
{/if}

<style lang="scss">
  @import "$lib/sass/_mixins.scss";

  .fixed-table-head:has(colgroup) {
    table-layout: fixed;
  }

  table {
    @include color-props(table, container);
    @include typography-container-props(table, container, paragraph);
    @include box-props-square-border(table, container, paragraph);
    @include box-size-props(table);
    border-collapse: collapse;
    @include box-shadow(table, container);
    margin-inline-start: auto;
    margin-inline-end: auto;
  }

  table :global(th) {
    @include color-props(table-head, text);
    @include typography-props-bold(table-head, header);
  }
  table :global(tr:has(th):first-child) {
    border-bottom: var(
      --table-first-row-bottom-border,
      var(--table-thick-border, 3px) solid
        var(--table-first-row-border-color, var(--secondary-bg))
    );
  }

  table > :global(tbody > tr > td),
  table > :global(tbody > tr > th),
  table > :global(thead > tr > th),
  table > :global(tr > td),
  table > :global(tr > th) {
    @include box-props-square-border(table-cell, cell, table);
    border-left: var(
      --table-border,
      1px solid var(--table-border-color, var(--secondary-bg))
    );
    border-right: var(
      --table-border,
      1px solid var(--table-border-color, var(--secondary-bg))
    );
  }
  table :global(tr > th:first-child:has(~ td)) {
    border-right: var(
      --table-first-row-bottom-border,
      var(--table-thick-border, 3px) solid
        var(--table-first-row-border-color, var(--secondary-bg))
    ) !important;
  }

  .table-scroll,
  .scrolling-table,
  .table-container {
    margin-block: var(--table-margin-block, var(--_figure-margin-block, 0));
  }

  /* Clip the veil at the table edge without creating a vertical scroller. */
  .scrolling-table {
    min-width: 0;
    max-width: 100%;
    overflow-y: clip;
    overflow-x: visible;
  }

  .table-scroll {
    max-width: 100%;
    overflow-x: auto;
    padding: var(--table-scroll-padding, 0 0 4px);
    scrollbar-width: thin;
  }

  .table-container {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--_background-color, var(--white, #fff));
    margin-inline-start: auto;
    margin-inline-end: auto;
  }
  .sticky :global(thead) {
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--table-sticky-header-bg, var(--primary-bg));
    box-shadow: var(
      --table-sticky-header-box-shadow,
      0 2px 5px rgba(0, 0, 0, 0.1)
    );
    margin: 0;
    padding: 0;
  }
  .veil {
    background-color: var(--_background-color, var(--white, #fff));
    position: sticky;
    top: -2em;
    height: 3em;
    width: 100%;
  }

  /* The wrapper, outside both horizontal strips, sticks vertically. */
  .table-head-sticky {
    position: sticky;
    top: var(--table-sticky-top, var(--padding, 0px));
    z-index: 2;
  }

  .table-head-sticky::before {
    content: " ";
    position: absolute;
    --table-sticky-offset: var(--table-sticky-top, var(--padding, 0px));
    --table-top-veil-height: calc(
      var(--table-sticky-offset) + 1px +
        var(
          --table-margin-top,
          var(
            --container-margin-top,
            var(--paragraph-margin-top, var(--margin-top, 0px))
          )
        )
    );
    top: calc(-1 * var(--table-top-veil-height));
    height: var(--table-top-veil-height);
    left: 0;
    width: 100%;
    @include color-props(table-backdrop, page, container);
    z-index: -1;
  }

  .table-head-strip {
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }
  .table-head-strip::-webkit-scrollbar {
    display: none;
  }
  .table-body-strip {
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
    padding: var(--table-scroll-padding, 0 0 4px);
    scrollbar-width: thin;
  }
  .fixed-table-head {
    @include color-props(table-head, table, container);
  }

  .table-head-sticky {
    margin-top: var(
      --table-margin-top,
      var(--container-margin-top, var(--paragraph-margin-top, var(--margin-top, 0px)))
    );
  }
  .table-body-strip {
    margin-bottom: var(
      --table-margin-bottom,
      var(
        --container-margin-bottom,
        var(--paragraph-margin-bottom, var(--margin-bottom, 0px))
      )
    );
  }
  .scrolling-table .fixed-table-head {
    margin-top: 0;
  }
  .scrolling-table .scrolling-table-body {
    margin-bottom: 0;
  }

  .scrolling-table-body {
    width: var(--table-width, max-content);
  }
  .scrolling-table-body > :global(thead > tr > th),
  .scrolling-table-body > :global(thead > tr > td),
  .scrolling-table-body > :global(tbody > tr > th),
  .scrolling-table-body > :global(tbody > tr > td),
  .scrolling-table-body > :global(tr > th),
  .scrolling-table-body > :global(tr > td) {
    max-width: var(--table-cell-max-width, 20em);
  }

  .scrolling-table :global([data-contain-frozen]) {
    --_frozen-line: var(--table-border-color, var(--border-color, currentColor));
    --_frozen-thick: var(--table-first-row-border-color, var(--secondary-bg));
    --_frozen-start: 0 0 0 transparent;
    --_frozen-end: inset -1px 0 0 var(--_frozen-line);
    position: sticky;
    left: calc(var(--_frozen-left, 0px) - 1px);
    z-index: 1;
    box-shadow: var(--_frozen-start), var(--_frozen-end);
  }
  .scrolling-table :global(td[data-contain-frozen]) {
    background-color: var(--table-frozen-bg, var(--_background-color, var(--white, #fff)));
  }
  .scrolling-table :global([data-contain-frozen~="first"]) {
    --_frozen-start: inset 1px 0 0 var(--_frozen-line);
  }
  .scrolling-table :global([data-contain-frozen~="edge"]) {
    --_frozen-end: inset calc(-1 * var(--table-thick-border, 3px)) 0 0
      var(--_frozen-thick);
  }
  .scrolling-table:has(
      .scrolling-table-body :global(tbody > tr > th:first-child)
    )
    :global(th:first-child[data-contain-frozen]) {
    --_frozen-end: inset calc(-1 * var(--table-thick-border, 3px)) 0 0
      var(--_frozen-thick);
  }
  .fixed-table-head :global(th) {
    @include color-props(table-head, text);
    @include typography-props-bold(table-head, header);
  }

  .fixed-table-head {
    margin-bottom: 0;
    padding-bottom: 0;
    box-shadow: 0;
    border-bottom: none;
  }
  .scrolling-table-body {
    margin-top: 0;
    padding-top: 0;
    border-top: none;
  }
  .scrolling-table-body :global(tbody > tr:first-child > td),
  .scrolling-table-body :global(tbody > tr:first-child > th) {
    border-top: none;
  }

  /* The measuring header participates in width layout at zero height. */
  .scrolling-table-body > :global(thead) {
    visibility: collapse;
  }
  .scrolling-table-body > :global(tr[data-contain-implicit-table-head]) {
    visibility: collapse;
  }

  .column-ruler {
    visibility: collapse;
  }
  .column-ruler > tr > td {
    padding: 0;
    border: 0;
  }

  @include responsive-content($max-width: 600px) {
    .scrolling-table,
    .table-container {
      overflow: auto;
      max-height: var(--table-max-height-small, 70vh);
      scrollbar-width: thin;
    }
    @supports (height: 100dvh) {
      .scrolling-table,
      .table-container {
        max-height: var(--table-max-height-small, 70dvh);
      }
    }

    .table-head-sticky {
      top: 0;
    }
    .table-head-sticky::before,
    .veil {
      display: none;
    }
  }

  table :global(tr[tabindex]) {
    @include clickable-cursor();
    @include focusable();
  }
  table :global(tr[tabindex] > th),
  table :global(tr[tabindex] > td),
  table :global(th[tabindex]),
  table :global(td[tabindex]) {
    @include clickable-cursor();
    @include clickable-affordance-transition();
  }
  table :global(tr[tabindex]:hover > th),
  table :global(tr[tabindex]:hover > td),
  table :global(tr[tabindex]:focus-visible > th),
  table :global(tr[tabindex]:focus-visible > td),
  table :global(th[tabindex]:hover),
  table :global(th[tabindex]:focus-visible),
  table :global(td[tabindex]:hover),
  table :global(td[tabindex]:focus-visible) {
    @include clickable-hover-affordance();
  }
  table :global(tr[tabindex]:active > th),
  table :global(tr[tabindex]:active > td),
  table :global(th[tabindex]:active),
  table :global(td[tabindex]:active) {
    @include clickable-active-affordance();
  }
  table :global(th[tabindex]),
  table :global(td[tabindex]) {
    @include focusable();
  }

  .scrolling-table:has(
      .scrolling-table-body :global(tbody > tr > th:first-child)
    ) {
    .fixed-table-head :global(tr > th:first-child),
    .scrolling-table-body :global(tbody > tr > th:first-child) {
      border-right: var(
        --table-first-row-bottom-border,
        var(--table-thick-border, 3px) solid
          var(--table-first-row-border-color, var(--secondary-bg))
      ) !important;
    }
  }

  table:has(:global(tbody > tr > th:first-child)) {
    :global(thead > tr > th:first-child),
    :global(tbody > tr > th:first-child) {
      border-right: var(
        --table-first-row-bottom-border,
        var(--table-thick-border, 3px) solid
          var(--table-first-row-border-color, var(--secondary-bg))
      );
    }
  }
</style>
