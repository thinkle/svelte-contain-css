import assert from "node:assert/strict";
import test from "node:test";
import { Linter } from "eslint";
import { recommended } from "../eslint/index.js";

function lint(code, extraConfig = {}) {
  return new Linter().verify(code, [recommended, extraConfig], "src/Test.svelte");
}

test("reports the fill token in CSS, static inline style and directives", () => {
  const messages = lint(`
<button class="control" style="color: var(--primary-bg)" style:color="var(--primary-bg)">Save</button>
<style lang="scss">
  .control { color: var(--link-fg, var(--primary-bg, #06c)); }
</style>`);
  assert.deepEqual(messages.map(({ messageId, line }) => [messageId, line]), [
    ["fillAsText", 2],
    ["fillAsText", 2],
    ["fillAsText", 4],
  ]);
});

test("preserves quoted values, filled surfaces, borders and dynamic values", () => {
  assert.deepEqual(lint(`
<div class="sample" style="--test: 'a; color: var(--primary-bg)';"></div>
<span style="color: {themeColor}"></span>
<style>
  .sample {
    --example: "a; color: var(--primary-bg)";
    background: var(--primary-bg);
    border: 1px solid var(--primary-bg);
    color: var(--primary-text-fg);
  }
</style>`), []);
});

test("reports private reads and writes even when the same name occurs elsewhere in a component", () => {
  const messages = lint(`
<Button --_color="red">Save</Button>
<div style:--_color={shade} class="other"></div>
<style>
  .other { color: var(--_color, currentColor); }
</style>`);
  assert.deepEqual(messages.map(({ messageId, line }) => [messageId, line]), [
    ["write", 2],
    ["write", 3],
    ["read", 5],
  ]);
  assert.match(messages[2].message, /var\(--current-fg\)/);
});

test("preserves unrelated private variables and supports a file-specific exception", () => {
  assert.deepEqual(lint('<span style="--_app-only-token: red; color: var(--_app-only-token)"></span>'), []);
  assert.deepEqual(lint('<span style="--_color: green; color: var(--_color)"></span>', {
    files: ["src/Test.svelte"],
    rules: { "contain/no-private-contain-vars": ["error", { allow: ["--_color"] }] },
  }), []);
});

test("reports explicit tooltip titles while preserving label semantics", () => {
  const messages = lint(`
<button TITLE={hint}>Save</button>
<span title="Supplemental">Hover</span>
<Button title="Panel title">Details</Button>
<iframe title="Map" src="/map"></iframe>
<abbr title="Cascading Style Sheets">CSS</abbr>
<svelte:head><title>Document title</title></svelte:head>
<svg><title>Graph</title><g title="SVG data"></g></svg>`);
  assert.deepEqual(messages.map(({ messageId, line }) => [messageId, line]), [
    ["nativeTitle", 2],
    ["nativeTitle", 3],
  ]);
});
