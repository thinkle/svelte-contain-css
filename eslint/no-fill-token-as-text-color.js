import { styleVisitors, varReads } from "./styles.js";

export default {
  meta: {
    type: "problem",
    docs: { description: "Use surface-aware Contain text colors in color declarations" },
    schema: [],
    messages: {
      fillAsText:
        "Use var(--primary-text-fg) or <Text primary> for text. --primary-bg is the primary surface fill.",
    },
  },
  create(context) {
    return styleVisitors(context, (property, value, offset) => {
      if (property.toLowerCase() !== "color" || value === undefined) return;
      for (const name of varReads(value)) {
        if (name !== "--primary-bg") continue;
        context.report({
          loc: context.sourceCode.getLocFromIndex(offset),
          messageId: "fillAsText",
        });
        break;
      }
    });
  },
};
