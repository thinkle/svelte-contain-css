import { cssProperties } from "./cssprops";

function buildVars(
  props: Record<string, unknown>,
  prefix: string,
  varList: readonly string[],
): string {
  let cssVars = "";
  for (const name of varList) {
    const value = props[name];
    // `0` is a meaningful length, so it is NOT skipped -- the old `if (value)`
    // test dropped it. `false` still is: Form and Fieldset type `border` as
    // `string | boolean`, where `false` means "no border", not the declaration
    // `--form-border: false`.
    if (value == null || value === "" || value === false) continue;
    cssVars += `--${prefix}-${toKebabCase(name)}: ${value};`;
  }
  for (const key in props) {
    // Custom properties arriving via an object spread -- see CssVarProps.
    if (key.startsWith("--")) cssVars += `${key}: ${props[key]};`;
  }
  return cssVars;
}

/** Merge CSS variables and caller style, leaving ordinary attributes separate. */
export function splitProps(
  props: Record<string, unknown>,
  prefix: string,
  varList: readonly string[] = [],
  extraVars = "",
): { style: string; attrs: Record<string, unknown> } {
  const attrs: Record<string, unknown> = {};
  for (const key in props) {
    if (key.startsWith("--")) continue; // becomes a declaration, not an attribute
    if (key === "style") continue; // returned separately
    if (varList.includes(key)) continue; // a style prop, not an attribute
    attrs[key] = props[key];
  }
  return {
    style: buildVars(props, prefix, varList) + extraVars + (props.style ?? ""),
    attrs,
  };
}

/** Convert style shorthands without consuming the element's other attributes. */
export function elementProps(
  props: Record<string, unknown>,
  prefix: string,
  varList: readonly string[] = [],
  extraVars = "",
): Record<string, unknown> {
  const { style, attrs } = splitProps(props, prefix, varList, extraVars);
  if (style) attrs.style = style;
  return attrs;
}

export function injectVars(
  props: Record<string, unknown>,
  prefix: string,
  varList: readonly string[],
): string {
  return buildVars(props, prefix, varList);
}

function toKebabCase(str: string) {
  return str.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}

export function copyCSSVariables(
  origin: HTMLElement,
  target: HTMLElement,
  variableList: string[] = cssProperties,
) {
  const styles = getComputedStyle(origin);
  for (let v of variableList) {
    target.style.setProperty(`--${v}`, styles.getPropertyValue(`--${v}`));
  }
}
