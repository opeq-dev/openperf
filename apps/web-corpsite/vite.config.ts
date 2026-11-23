import { fileURLToPath } from "node:url";

import { lingui } from "@lingui/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import {
  createFileSystemGeneratorCache,
  createGenerator,
  remarkAutoTypeTable,
} from "fumadocs-typescript";
import { defineConfig, lazyPlugins } from "vite-plus";

const typeTableGenerator = createGenerator({
  cache: createFileSystemGeneratorCache("node_modules/.cache/fumadocs-typescript"),
});

export default defineConfig({
  test: {
    fsModuleCache: true,
    isolate: false,
    include: ["src/**/*.test.ts"],
  },
  plugins: lazyPlugins(() => [
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          remarkPlugins: [[remarkAutoTypeTable, { generator: typeTableGenerator }]],
        },
      },
    }),
    tailwindcss(),
    tanstackStart({ prerender: { enabled: false } }),
    lingui({ cwd: import.meta.dirname, macroTransform: true }),
    react(),
  ]),
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  preview: {
    host: "127.0.0.1",
  },
  server: {
    host: "127.0.0.1",
    port: 4300,
    strictPort: true,
  },
});
