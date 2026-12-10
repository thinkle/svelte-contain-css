import { getContext } from "svelte";
import { readable, type Readable } from "svelte/store";

export type FormItemDefaults = {
  layout?: "side" | "above" | "below";
  collapseSide?: boolean;
  fullWidth?: boolean;
  globalInputStyles?: boolean;
  multiline?: boolean;
};

export const formItemContext = "formItemDefaults";

export function getFormItemDefaults(): Readable<FormItemDefaults> {
  const defaults = getContext<FormItemDefaults | Readable<FormItemDefaults> | undefined>(formItemContext);
  if (defaults && "subscribe" in defaults) return defaults;
  return readable(defaults ?? {});
}
