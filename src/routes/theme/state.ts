import { writable } from "svelte/store";
import { colorThemes, extraThemes, typographyThemes } from "./options";

export const defaultColorTheme = colorThemes.findIndex(({ name }) => name === "Defaults");

export const themeState = writable({
  fullTheme: 0,
  headingTheme: 0,
  // Start on "Light or Dark", as the Svelte 5 docs do. The bare defaults set
  // no syntax colors (--code-*-fg), so code examples would render as plain
  // text until a theme was picked.
  colorTheme: colorThemes.findIndex(({ name }) => name === "Light or Dark"),
  typographyTheme: typographyThemes.findIndex(({ name }) => name === "Defaults"),
  enabledExtras: extraThemes.map(() => false),
  rawCss: "",
  primaryAccent: "",
  secondaryAccent: "",
});
