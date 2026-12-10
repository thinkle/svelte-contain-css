import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { styleVisitors, varReads } from "./styles.js";

const readSuggestions = new Map([
  ["--_color", "Read var(--current-fg) instead."],
  ["--_background-color", "Read var(--current-bg) instead."],
]);

let knownNames;

function collectPrivateNames(dir, output) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) collectPrivateNames(file, output);
    else if (/\.(css|scss|js|ts|svelte)$/.test(entry.name)) {
      for (const [name] of readFileSync(file, "utf8").matchAll(/--_[\w-]+/g)) {
        output.add(name);
      }
    }
  }
}

function privateNames() {
  if (knownNames) return knownNames;
  const dist = fileURLToPath(new URL("../dist/", import.meta.url));
  const source = fileURLToPath(new URL("../src/lib/", import.meta.url));
  knownNames = new Set();
  collectPrivateNames(existsSync(dist) ? dist : source, knownNames);
  return knownNames;
}

export default {
  meta: {
    type: "problem",
    docs: { description: "Use Contain's public styling API instead of private custom properties" },
    schema: [
      {
        type: "object",
        properties: { allow: { type: "array", items: { type: "string" } } },
        additionalProperties: false,
      },
    ],
    messages: {
      read: "{{name}} is a private Contain variable. {{suggestion}}",
      write: "Setting {{name}} overrides a private Contain variable. Use a public theming variable for the component instead.",
    },
  },
  create(context) {
    const known = privateNames();
    const allow = new Set(context.options[0]?.allow);
    const shouldReport = (name) => known.has(name) && !allow.has(name);
    return styleVisitors(context, (property, value, offset) => {
      const loc = context.sourceCode.getLocFromIndex(offset);
      if (shouldReport(property)) context.report({ loc, messageId: "write", data: { name: property } });
      if (value === undefined) return;
      for (const name of new Set(varReads(value))) {
        if (!shouldReport(name)) continue;
        context.report({
          loc,
          messageId: "read",
          data: { name, suggestion: readSuggestions.get(name) ?? "Read a documented public variable instead." },
        });
      }
    });
  },
};
