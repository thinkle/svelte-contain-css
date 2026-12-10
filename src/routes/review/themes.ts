import { colorThemes, fullThemes } from "../theme/options";

function slug(file: string) {
  if (!file) return "defaults";
  if (file === "themes/lightordark.css") return "light-or-dark";
  return file.replace(/^themes\//, "").replace(/\.css$/, "");
}

export const reviewGroups = [
  { label: "Color palettes", entries: colorThemes },
  { label: "Complete themes", entries: fullThemes.filter(({ file }) => file) },
].map(({ label, entries }) => ({
  label,
  themes: entries.map((entry) => ({ ...entry, slug: slug(entry.file) })),
}));

export const reviewThemes = reviewGroups.flatMap(({ themes }) => themes);
