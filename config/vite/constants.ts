import { fileURLToPath } from "node:url";

export const stylesheet = fileURLToPath(new URL("../../apps/web/src/styles.css", import.meta.url));

export const corpsiteStylesheet = fileURLToPath(
  new URL("../../apps/web-corpsite/src/styles/index.css", import.meta.url),
);

export const deftStylesheet = fileURLToPath(
  new URL("../../packages/deft/src/styles/index.css", import.meta.url),
);

export const deftPreviewFiles = [
  "apps/web-corpsite/examples/**",
  "apps/web-corpsite/src/features/deft/**",
];

export const generatedFiles = [
  "apps/web/src/routeTree.gen.ts",
  "apps/web-corpsite/src/routeTree.gen.ts",
  "apps/web/src/libs/api/generated/**",
  "apps/web/src/libs/tailwind/cnTables.gen.ts",
  "packages/deft/src/libs/tailwind/cnTables.gen.ts",
  "apps/web-corpsite/src/locales/**",
];
