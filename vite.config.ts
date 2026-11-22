import { fileURLToPath } from "node:url";

import { createFmtConfig, createLintConfig } from "@opeq-dev/devkit-oxc";
import { defineConfig } from "vite-plus";

import { overrides, rules } from "./config/oxlint";
import {
  buildCoverage,
  buildTestProjects,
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
    ...createFmtConfig({
      stylesheet,
      ignorePatterns: [
        ...generatedFiles,
        "packages/deft/src/styles/palettes.gen.css",
        "packages/server/src/platform/postgres/migrations/**",
      ],
    }),
    overrides: [
      {
        files: ["packages/deft/**", "apps/docs/**"],
        options: { sortTailwindcss: { stylesheet: deftStylesheet } },
      },
    ],
  },
  lint: createLintConfig({
    jsPlugins: [
      fileURLToPath(new URL("./config/oxlint/local-plugin.ts", import.meta.url)),
      "oxlint-tailwindcss",
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      { name: "lingui", specifier: "eslint-plugin-lingui" },
      { name: "perfectionist", specifier: "eslint-plugin-perfectionist" },
    ],
    rules,
    settings: {
      tailwindcss: {
        entryPoint: [
          { files: "packages/deft/**", use: deftStylesheet },
          { files: "apps/docs/**", use: deftStylesheet },
          { files: "**", use: stylesheet },
        ],
      },
    },
    ignorePatterns: generatedFiles,
    overrides,
  }),
});
