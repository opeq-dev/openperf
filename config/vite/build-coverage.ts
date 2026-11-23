import type { TestUserConfig } from "vite-plus";

export const buildCoverage = (integration: boolean): NonNullable<TestUserConfig["coverage"]> => ({
  provider: "istanbul",
  include: [
    "apps/*/src/**/*.{ts,tsx}",
    "packages/*/src/**/*.{ts,tsx}",
    "tools/*/src/**/*.{ts,tsx}",
  ],
  exclude: [
    "**/*.test.{ts,tsx}",
    "**/*.integration.test.ts",
    "**/*.bench.ts",
    "**/*.fixture.ts",
    "**/testing/**",
    "**/libs/testing/**",
    "**/generated/**",
    "**/*.gen.ts",
    "apps/web/src/routes/**",
    "apps/web-corpsite/**",
    "tools/e2e/**",
    "tools/load/**",
    "tools/screenshots/**",
  ],
  reporter: ["text-summary", "json-summary", "html", "lcov"],
  thresholds: integration
    ? {
        "packages/server/src/**": { lines: 93, statements: 93, branches: 89, functions: 85 },
        "packages/sdk/src/**": { lines: 88, statements: 88, branches: 80, functions: 87 },
        "packages/shared/src/**": { lines: 99, statements: 99, branches: 97, functions: 99 },
        "packages/stacktrace/src/**": { lines: 99, statements: 99, branches: 85, functions: 99 },
        "apps/api/src/**": { lines: 92, statements: 91, branches: 78, functions: 90 },
        "apps/api-ingest/src/**": { lines: 86, statements: 86, branches: 97, functions: 93 },
        "apps/mcp/src/**": { lines: 82, statements: 81, branches: 90, functions: 80 },
      }
    : {},
});
