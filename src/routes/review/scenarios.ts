import type { ComponentType } from "svelte";

const components = import.meta.glob<ComponentType>("./scenarios/*.svelte", {
  eager: true,
  import: "default",
});

export type ReviewScenario = {
  id: string;
  title: string;
  component: ComponentType;
};

const entries = [
  ["blog-mockup", "The Tidy Shelf (Blog)", "BlogMockup"],
  ["incredible-app-shell", "Containership Console", "IncredibleAppShell"],
  ["layout-workbench", "Container Store Report", "LayoutWorkbench"],
  ["launch-studio", "Containment Doctrine Studio", "LaunchStudio"],
  ["table-workbench", "Container Thesaurus", "TableWorkbench"],
  ["visual-system-board", "Contain Depot Board", "VisualSystemBoard"],
];

export const reviewScenarios = entries.flatMap(([id, title, filename]): ReviewScenario[] => {
  const component = components[`./scenarios/${filename}.svelte`];
  return component ? [{ id, title, component }] : [];
});
