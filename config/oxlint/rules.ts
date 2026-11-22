import type { createLintConfig } from "@opeq-dev/devkit-oxc";
import { configs as perfectionistConfigs } from "eslint-plugin-perfectionist";

export const rules = {
  ...perfectionistConfigs["recommended-alphabetical"].rules,
  "perfectionist/sort-classes": "off",
  "perfectionist/sort-decorators": "off",
  "perfectionist/sort-imports": "off",
  "perfectionist/sort-maps": "off",
  "perfectionist/sort-objects": "off",
  "perfectionist/sort-sets": "off",
  "typescript/consistent-type-definitions": "off",
  "local/feature-layer-imports": "error",
  "local/server-module-imports": "error",
  "local/mutation-hook-name": "error",
  "eslint/no-restricted-imports": [
    "error",
    {
      paths: [
        { name: "lucide-react", message: "Use @tabler/icons-react instead." },
        {
          name: "@lingui/core",
          importNames: ["i18n"],
          message: "Use the per-request I18n instance from useLingui() or an i18n parameter.",
        },
        {
          name: "@lingui/core/macro",
          importNames: ["t", "select", "selectOrdinal"],
          message: "Use msg with an i18n parameter, useLingui(), or <Trans>.",
        },
      ],
      patterns: ["@/features/*/*/*", "@hugeicons/*"],
    },
  ],
  "typescript/only-throw-error": [
    "error",
    {
      allow: [
        { from: "package", name: "Redirect", package: "@tanstack/router-core" },
        { from: "package", name: "NotFoundError", package: "@tanstack/router-core" },
      ],
    },
  ],
} satisfies Parameters<typeof createLintConfig>[0]["rules"];
