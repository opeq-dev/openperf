import { fileURLToPath } from "node:url";

import { defineConfig } from "vite-plus";

import { overrides, rules } from "./config/oxlint";
import {
  buildCoverage,
  buildTestProjects,
  corpsiteStylesheet,
  deftPreviewFiles,
  deftStylesheet,
  generatedFiles,
  stylesheet,
} from "./config/vite";

const integration = process.env.TEST_SUITE === "integration";

export default defineConfig({
  test: {
    fsModuleCache: !integration,
    projects: buildTestProjects(integration),
    globalSetup: integration
      ? [fileURLToPath(new URL("./scripts/testing/setup-integration.ts", import.meta.url))]
      : [],
    passWithNoTests: true,
    silent: "passed-only",
    slowTestThreshold: 1000,
    coverage: buildCoverage(integration),
  },
  fmt: {
    semi: true,
    singleQuote: false,
    trailingComma: "all",
    printWidth: 100,
    ignorePatterns: [
      ...generatedFiles,
      "packages/deft/src/styles/palettes.gen.css",
      "packages/server/src/platform/postgres/migrations/**",
    ],
    sortImports: true,
    sortPackageJson: { sortScripts: true },
    sortTailwindcss: { stylesheet },
    overrides: [
      {
        files: ["apps/web-corpsite/**"],
        options: { sortTailwindcss: { stylesheet: corpsiteStylesheet } },
      },
      {
        files: ["packages/deft/**", ...deftPreviewFiles],
        options: { sortTailwindcss: { stylesheet: deftStylesheet } },
      },
    ],
  },
  lint: {
    plugins: ["eslint", "typescript", "react", "unicorn", "import", "jsdoc", "oxc", "node"],
    jsPlugins: [
      fileURLToPath(new URL("./config/oxlint/plugin/index.ts", import.meta.url)),
      "oxlint-tailwindcss",
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      { name: "lingui", specifier: "eslint-plugin-lingui" },
      { name: "perfectionist", specifier: "eslint-plugin-perfectionist" },
    ],
    categories: { correctness: "error", suspicious: "error", perf: "error" },
    rules,
    settings: {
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
  },
});
