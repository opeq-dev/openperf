import type { KnipConfiguration } from "knip";

const generatedIssues = [
  "duplicates",
  "enumMembers",
  "exports",
  "namespaceMembers",
  "nsExports",
  "nsTypes",
  "types",
] as const;

export default {
  includeEntryExports: true,
  ignoreIssues: {
    "**/generated/**": [...generatedIssues],
    "**/*.gen.ts": [...generatedIssues],
    "**/*.config.ts": ["exports"],
    "**/src/testing/setup-integration.ts": ["exports"],
    "tools/e2e/src/testing/setup-e2e.ts": ["exports"],
  },
  workspaces: {
    ".": {
      ignoreDependencies: ["portless"],
    },
    "apps/*": {},
    "packages/*": {},
    "tools/*": {},
    "apps/web": {
      entry: [
        "lingui.config.ts",
        "openapi-ts.config.ts",
        "src/**/*.test.tsx",
        "src/testing/setupDom.ts",
      ],
      ignoreDependencies: ["@tanstack/history"],
    },
    "apps/docs": {
      entry: ["blume.config.ts", "lingui.config.ts", "examples/**/*.tsx", "docs/**/meta.ts"],
      includeEntryExports: false,
      ignoreDependencies: ["@fontsource-variable/manrope"],
    },
    "packages/deft": {
      entry: ["src/**/*.test.tsx"],
      includeEntryExports: false,
    },
    "packages/sdk": {
      entry: [
        "src/{browser,bun,cli,node}/index.ts",
        "src/cli/bin.ts",
        "src/*/libs/testing/fixtures/*.{mjs,ts}",
      ],
      includeEntryExports: false,
    },
    "packages/server": {
      entry: ["src/testing/setup-integration.ts"],
    },
    "apps/api": {
      entry: ["src/testing/setup-integration.ts"],
    },
    "apps/api-ingest": {
      entry: ["src/testing/setup-integration.ts"],
    },
    "apps/mcp": {
      entry: ["src/testing/setup-integration.ts"],
    },
    "tools/e2e": {
      entry: ["src/**/*.e2e.test.ts", "src/testing/setup-e2e.ts"],
    },
    "tools/load": {
      entry: ["src/k6/*.ts"],
      includeEntryExports: false,
      ignoreDependencies: ["k6"],
    },
    "tools/e2e/sample-apps/*": {
      entry: ["*.ts"],
    },
    "tools/e2e/sample-apps/browser": {
      entry: ["src/main.ts"],
      ignoreDependencies: ["vite"],
    },
  },
} satisfies KnipConfiguration;
