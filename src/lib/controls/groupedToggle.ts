import { COLOR_VARS, TYPOGRAPHY_VARS } from "$lib/styleProps";

export const groupedItemStyleVars = [
  ...COLOR_VARS,
  ...TYPOGRAPHY_VARS,
  "padding",
  "width",
  "height",
  "checkedBg",
  "checkedFg",
] as const;

let nextDescriptionId = 0;

/** Called on mount so an aborted render cannot change hydrated markup. */
export function groupedItemDescriptionId(): string {
  let id: string;
  do {
    id = `contain-grouped-item-reason-${++nextDescriptionId}`;
  } while (document.getElementById(id));
  return id;
}
