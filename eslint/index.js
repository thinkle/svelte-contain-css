import * as parser from "svelte-eslint-parser";
import noFillTokenAsTextColor from "./no-fill-token-as-text-color.js";
import noNativeTitle from "./no-native-title.js";
import noPrivateContainVars from "./no-private-contain-vars.js";

const plugin = {
  meta: { name: "contain-css-svelte" },
  rules: {
    "no-fill-token-as-text-color": noFillTokenAsTextColor,
    "no-native-title": noNativeTitle,
    "no-private-contain-vars": noPrivateContainVars,
  },
};

export const recommended = {
  name: "contain/recommended",
  files: ["**/*.svelte"],
  languageOptions: { parser },
  plugins: { contain: plugin },
  rules: {
    "contain/no-fill-token-as-text-color": "error",
    "contain/no-native-title": "error",
    "contain/no-private-contain-vars": "error",
  },
};

export default plugin;
