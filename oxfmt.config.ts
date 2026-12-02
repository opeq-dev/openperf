import { defineConfig } from "oxfmt";

import {
  corpsiteStylesheet,
  deftPreviewFiles,
  deftStylesheet,
  generatedFiles,
  stylesheet,
} from "./config/oxc/index.ts";

export default defineConfig({
  semi: true,
  singleQuote: false,
  trailingComma: "all",
  printWidth: 100,
  ignorePatterns: [
    ...generatedFiles,
    "packages/deft/src/styles/palettes.gen.css",
    "packages/server/src/platform/postgres/migrations/**",
    "**/CHANGELOG.md",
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
});
