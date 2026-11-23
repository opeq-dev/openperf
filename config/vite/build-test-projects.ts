import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";

import type { TestProjectConfiguration } from "vite-plus";

const integrationProjects = [
  { root: "packages/server", isolate: true, groupOrder: 1 },
  { root: "apps/api", isolate: false, groupOrder: 1 },
  { root: "apps/api-ingest", isolate: false, groupOrder: 1 },
  { root: "apps/mcp", isolate: false, groupOrder: 1 },
  { root: "packages/seeder", isolate: true, groupOrder: 2 },
];

const toProjectName = (root: string, suffix: string) =>
  `@openperf/${root.split("/").at(-1)}:${suffix}`;

export const buildTestProjects = (integration: boolean): TestProjectConfiguration[] => [
  "apps/*",
  "!apps/web-corpsite",
  "packages/*",
  "tools/*",
  "!tools/e2e",
  ...["apps/web", "packages/deft"].map((root) => ({
    extends: `./${root}/vite.config.ts`,
    test: {
      name: toProjectName(root, "dom"),
      root: `./${root}`,
      include: ["src/**/*.test.tsx"],
      exclude: ["**/node_modules/**", "src/**/*.test.ts"],
      environment: "happy-dom",
      setupFiles: [
        fileURLToPath(new URL(`../../${root}/src/testing/setupDom.ts`, import.meta.url)),
      ],
    },
  })),
  {
    test: {
      name: toProjectName("packages/sdk", "dom"),
      root: "./packages/sdk",
      include: ["src/browser/**/*.test.ts"],
      benchmark: { include: [] },
      environment: "happy-dom",
      environmentOptions: { happyDOM: { url: "https://app.test/" } },
    },
  },
  ...(integration ? integrationProjects : []).map(({ root, isolate, groupOrder }) => ({
    test: {
      name: toProjectName(root, "integration"),
      root: `./${root}`,
      include: ["src/**/*.integration.test.ts"],
      isolate,
      maxWorkers: Math.min(10, availableParallelism()),
      fsModuleCache: false,
      sequence: { groupOrder },
    },
  })),
];
