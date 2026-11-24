import { fileURLToPath } from "node:url";

import { defineConfig } from "oxlint";

import {
  corpsiteStylesheet,
  deftPreviewFiles,
  deftStylesheet,
  generatedFiles,
  stylesheet,
} from "./config/oxc/index.ts";
import { overrides, rules } from "./config/oxlint/index.ts";

export default defineConfig({
  plugins: ["eslint", "typescript", "react", "unicorn", "import", "jsdoc", "oxc", "node"],
  jsPlugins: [
    fileURLToPath(new URL("./config/oxlint/plugin/index.ts", import.meta.url)),
    "oxlint-tailwindcss",
    { name: "bun-test", specifier: "eslint-plugin-jest" },
    { name: "lingui", specifier: "eslint-plugin-lingui" },
    { name: "perfectionist", specifier: "eslint-plugin-perfectionist" },
  ],
  categories: { correctness: "error", suspicious: "error", perf: "error" },
  rules,
  settings: {
    jest: { globalPackage: "bun:test" },
    tailwindcss: {
      entryPoint: [
        { files: "packages/deft/**", use: deftStylesheet },
        ...deftPreviewFiles.map((files) => ({ files, use: deftStylesheet })),
        { files: "apps/web-corpsite/**", use: corpsiteStylesheet },
        { files: "**", use: stylesheet },
      ],
    },
  },
  ignorePatterns: ["**/dist/**", "**/generated/**", ...generatedFiles],
  overrides,
  options: { typeAware: true, typeCheck: true },
});
