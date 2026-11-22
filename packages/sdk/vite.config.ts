import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: [
    {
      entry: {
        "node/index": "src/node/index.ts",
      },
      platform: "node",
      format: ["esm", "cjs"],
      fixedExtension: true,
      deps: {
        alwaysBundle: ["@opentelemetry/semantic-conventions/incubating"],
        onlyBundle: [
          "@fastify/otel",
          "@isaacs/nonrecursive-glob-match",
          "@opentelemetry/semantic-conventions",
          "balanced-match",
          "brace-expansion",
          "minimatch",
        ],
      },
      dts: true,
      sourcemap: true,
    },
    {
      entry: { "cli/bin": "src/cli/bin.ts" },
      platform: "node",
      format: "esm",
      fixedExtension: true,
      deps: { onlyBundle: [] },
      dts: false,
      sourcemap: true,
    },
    {
      entry: { "browser/index": "src/browser/index.ts" },
      platform: "browser",
      format: "esm",
      fixedExtension: true,
      deps: { onlyBundle: [] },
      dts: true,
      sourcemap: true,
    },
  ],
  test: {
    fsModuleCache: true,
    exclude: ["**/node_modules/**", "src/browser/**"],
  },
});
