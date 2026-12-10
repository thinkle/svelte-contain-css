import { getContext, setContext } from "svelte";

/** Returns the element that scrolls a Page’s content, or null. */
export type PageScroller = () => HTMLElement | null;

const key = Symbol("contain-page-scroller");

/** Called by `Page`; consumers use `getPageScroller`. */
export function setPageScroller(scroller: PageScroller): void {
  setContext(key, scroller);
}

/**
 * Call during component initialization. Invoke the returned getter in an
 * event handler or after mount to read the nearest Page's scrolling element.
 * The getter returns null outside a Page and before its content is bound.
 */
export function getPageScroller(): PageScroller {
  return getContext<PageScroller | undefined>(key) ?? (() => null);
}
