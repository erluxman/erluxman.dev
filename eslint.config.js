import js from "@eslint/js";
import globals from "globals";

const quiet = { "no-control-regex": "off", "no-unused-vars": ["error", { argsIgnorePattern: "^_", ignoreRestSiblings: true }] };

export default [
  { ignores: ["dist"] },
  { ...js.configs.recommended, files: ["**/*.js"], languageOptions: { globals: globals.browser }, rules: { ...js.configs.recommended.rules, ...quiet } },
  { ...js.configs.recommended, files: ["**/*.mjs", "eslint.config.js"], languageOptions: { globals: globals.node }, rules: { ...js.configs.recommended.rules, ...quiet } },
];
