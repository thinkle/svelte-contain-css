import { writable } from "svelte/store";
import { colorThemes, extraThemes, typographyThemes } from "./options";

export const defaultColorTheme = colorThemes.findIndex(({ name }) => name === "Defaults");

export const themeState = writable({
  fullTheme: 0,
  headingTheme: 0,
  colorTheme: defaultColorTheme,
  typographyTheme: typographyThemes.findIndex(({ name }) => name === "Defaults"),
  enabledExtras: extraThemes.map(() => false),
  rawCss: "",
  primaryAccent: "",
  secondaryAccent: "",
});
