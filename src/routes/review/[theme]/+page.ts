import { error } from "@sveltejs/kit";
import type { EntryGenerator, PageLoad } from "./$types";
import { reviewThemes } from "../themes";

export const entries: EntryGenerator = () => reviewThemes.map(({ slug }) => ({ theme: slug }));

export const load: PageLoad = ({ params }) => {
  const theme = reviewThemes.find(({ slug }) => slug === params.theme);
  if (!theme) error(404, "Theme not found");
  return { theme };
};
