import postcss from "postcss";
import parseValue from "postcss-value-parser";

export function varReads(value) {
  const names = [];
  parseValue(value).walk((node) => {
    if (node.type !== "function" || node.value.toLowerCase() !== "var") return;
    const name = node.nodes.find(({ type }) => type !== "space" && type !== "comment");
    if (name?.type === "word" && name.value.startsWith("--")) names.push(name.value);
  });
  return names;
}

function staticValue(nodes) {
  if (!nodes?.length || nodes.some((node) => node.type !== "SvelteLiteral")) return;
  return nodes.map((node) => node.value).join("");
}

function inlineDeclarations(text, offset, visit) {
  const prefix = "x{";
  let root;
  try {
    root = postcss.parse(prefix + text + "}");
  } catch (error) {
    if (error.name !== "CssSyntaxError") throw error;
    return;
  }
  for (const declaration of root.first.nodes ?? []) {
    if (declaration.type !== "decl") continue;
    visit(declaration.prop, declaration.value, offset + declaration.source.start.offset - prefix.length);
  }
}

export function styleVisitors(context, visit) {
  const services = context.sourceCode.parserServices;
  return {
    SvelteStyleElement() {
      const style = services.getStyleContext?.();
      if (style?.status !== "success") return;
      style.sourceAst.walkDecls((node) => {
        visit(node.prop, node.value, node.source.start.offset);
      });
    },
    SvelteAttribute(node) {
      const { name } = node.key;
      const value = staticValue(node.value);
      if (name === "style" && value !== undefined) {
        inlineDeclarations(value, node.value[0].range[0], visit);
      } else if (name.startsWith("--")) {
        visit(name, value, node.range[0]);
      }
    },
    SvelteStyleDirective(node) {
      visit(node.key.name.name, staticValue(node.value), node.range[0]);
    },
  };
}
