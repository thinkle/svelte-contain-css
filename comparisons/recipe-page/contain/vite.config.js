import { defineConfig } from "vite";
import postcssImport from "postcss-import";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  root: import.meta.dirname,
  base: "./",
  resolve: { alias: { "contain-css-svelte/Card.svelte": import.meta.dirname + "/../node_modules/contain-css-svelte/dist/Card.svelte" } },
  plugins: [svelte()],
  css: { postcss: { plugins: [postcssImport()] } },
  build: { outDir: "dist", emptyOutDir: true },
});
