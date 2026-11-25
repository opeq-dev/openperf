import { readdirSync } from "node:fs";

import type { OxlintConfig } from "oxlint";

const readDirectories = (path: string) =>
  readdirSync(new URL(path, import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

const serverModules = [
  ...readDirectories("../../packages/server/src/").filter((name) => name !== "platform"),
  ...readDirectories("../../packages/server/src/platform/"),
];

export const overrides = [
  {
    files: ["**/*.test.ts", "**/*.test.tsx"],
    rules: {
      "eslint/max-lines": "off",
      "eslint/max-lines-per-function": "off",
      "typescript/await-thenable": "off",
      "typescript/no-unsafe-argument": "off",
      "typescript/no-unsafe-assignment": "off",
      "bun-test/consistent-test-it": ["error", { fn: "it" }],
      "bun-test/no-identical-title": "error",
      "bun-test/valid-title": ["error", { mustMatch: { it: "^should " } }],
    },
  },
  {
    files: ["config/oxc/**", "config/oxlint/**", "oxfmt.config.ts", "oxlint.config.ts"],
    rules: {
      "import/extensions": ["error", "always", { ignorePackages: true, checkTypeImports: true }],
    },
  },
  {
    files: ["apps/web/src/libs/api/index.ts"],
    rules: {
      "local/no-export-star": "off",
    },
  },
  {
    files: ["packages/server/src/**"],
    rules: {
      "eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: serverModules.map((name) => `**/${name}/*`),
              message: "Import another server module through its barrel.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["packages/sdk/src/browser/**", "packages/sdk/src/core/**"],
    rules: {
      "eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["node:*"],
              message: "Browser and core code runs outside Node. Keep Node APIs in /node and /bun.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/**"],
    rules: {
      "typescript/consistent-type-imports": "off",
    },
  },
  {
    files: ["apps/api/src/common/logging/logging.module.ts"],
    rules: {
      "local/max-params": "off",
    },
  },
  {
    files: [
      "apps/web/src/**",
      "apps/web-corpsite/src/**",
      "apps/web-corpsite/examples/**",
      "packages/deft/src/**",
    ],
    rules: {
      "unicorn/filename-case": ["error", { cases: { camelCase: true, pascalCase: true } }],
      "local/split-tailwind-classes": "error",
    },
  },
  {
    files: ["packages/server/src/platform/email/components/**"],
    rules: {
      "tailwindcss/no-unknown-classes": "off",
    },
  },
  {
    files: ["apps/web/src/routes/**", "apps/web-corpsite/src/routes/**"],
    rules: {
      "unicorn/filename-case": "off",
    },
  },
  {
    files: ["apps/web-corpsite/src/routes/**"],
    rules: {
      "eslint/no-underscore-dangle": ["error", { allow: ["_splat"] }],
    },
  },
  {
    files: ["apps/web-corpsite/src/components/example/ExampleFrame.tsx"],
    rules: {
      "react/iframe-missing-sandbox": "off",
    },
  },
  {
    files: [
      "apps/web/src/**/*.tsx",
      "apps/web/src/**/pages/**",
      "apps/web/src/**/api/**",
      "apps/web/src/hooks/**",
    ],
    rules: {
      "local/no-wall-clock": "error",
    },
  },
  {
    files: ["apps/web/src/hooks/useNow.ts"],
    rules: {
      "local/no-wall-clock": "off",
    },
  },
  {
    files: ["apps/api/src/app.module.ts"],
    rules: {
      "import/max-dependencies": "off",
    },
  },
  {
    files: [
      "apps/api/src/**",
      "apps/api-ingest/src/**",
      "apps/mcp/src/**",
      "apps/worker-errors/src/**",
      "apps/worker-jobs/src/**",
      "packages/server/src/**",
    ],
    rules: {
      "eslint/no-console": "error",
    },
  },
  {
    files: [
      "apps/api/src/openapi.ts",
      "packages/sdk/src/cli/libs/command/run-cli.ts",
      "packages/seeder/src/cli.ts",
      "tools/bench/src/client.ts",
      "tools/bench/src/run.ts",
      "tools/worktree/**",
    ],
    rules: {
      "eslint/no-console": "off",
    },
  },
  {
    files: ["tools/e2e/sample-apps/**"],
    rules: {
      "node/no-process-env": "off",
    },
  },
  {
    files: ["apps/web/src/**", "packages/deft/src/**"],
    plugins: ["jsx-a11y"],
    rules: {
      "lingui/no-unlocalized-strings": [
        "error",
        {
          ignore: [
            "^[a-z_\\d#./\\\\]\\S*$",
            "^(?=.*[-:\\[\\]/])[a-z0-9\\s\\[\\]()_:/.%$#&>*+,'!-]+$",
            "^(OpenPerf|OP|OTLP|DSN|SDK|UTC|JSON|API|URL|ID|AI|MCP|HTTP|HTTPS|SQL|Apdex|Web Vitals|Waterfall)$",
            "^[A-Z0-9_]+$",
            "^[A-Z]+-\\d+$",
            "^use client$",
          ],
          ignoreNames: [
            {
              regex: {
                pattern:
                  "^(className|.*ClassName|autoComplete|columns|compactColumns|rootMargin|id|key|hotkey|to|from|href|type|name|slot|variant|size|content|.*Snippet)$",
              },
            },
          ],
          ignoreFunctions: [
            "cn",
            "tv",
            "createFileRoute",
            "getRouteApi",
            "matchOperation",
            "Error",
          ],
        },
      ],
    },
  },
  {
    files: [
      "**/*.test.ts",
      "**/*.test.tsx",
      "**/*.fixture.ts",
      "apps/web/src/server.ts",
      "apps/web/src/libs/cookie/writeCookie.ts",
      "apps/web/src/features/traces/libs/createSpanFixture.ts",
      "packages/deft/src/libs/palettes/toPalettesCss.ts",
      "apps/web/src/features/projects/libs/getProjectFrameworkLabel.ts",
      "apps/web/src/features/settings/libs/parseUserAgent.ts",
      "apps/web/src/features/attributes/libs/attributes/getContexts.ts",
      "apps/web/src/libs/vocabulary/**",
    ],
    rules: {
      "lingui/no-unlocalized-strings": "off",
    },
  },
  {
    files: [
      "**/environment.ts",
      "**/testing/constants.ts",
      "packages/server/drizzle.config.ts",
      "apps/web/src/functions/isomorphic/readPublicEnv.isomorph.ts",
      "apps/web/src/libs/public-env/resolveApiOrigin.ts",
      "packages/sdk/src/server/libs/env/get-process-env.ts",
      "packages/sdk/src/cli/bin.ts",
    ],
    rules: {
      "node/no-process-env": "off",
    },
  },
  {
    files: ["apps/api/src/**/*.controller.ts"],
    rules: {
      "eslint/max-lines-per-function": "off",
    },
  },
] satisfies OxlintConfig["overrides"];
