export default {
  meta: {
    type: "suggestion",
    docs: { description: "Use Contain Tooltip instead of native HTML title for supplemental help" },
    schema: [],
    messages: {
      nativeTitle:
        "Use <Tooltip> for supplemental help. Give an icon-only control an accessible name such as aria-label.",
    },
  },
  create(context) {
    return {
      SvelteElement(node) {
        if (node.kind !== "html") return;
        if (["abbr", "iframe"].includes(node.name.name.toLowerCase())) return;
        // The parser also marks SVG and MathML as HTML. A foreignObject
        // establishes an HTML subtree inside SVG.
        for (let parent = node; parent; parent = parent.parent) {
          if (parent.type !== "SvelteElement") continue;
          if (parent.name.name === "foreignObject") {
            if (parent === node) return;
            break;
          }
          if (parent.name.name === "svg" || parent.name.name === "math") return;
        }
        for (const attribute of node.startTag.attributes) {
          if (attribute.type === "SvelteAttribute" && attribute.key.name.toLowerCase() === "title") {
            context.report({ node: attribute, messageId: "nativeTitle" });
          }
        }
      },
    };
  },
};
