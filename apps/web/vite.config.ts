import { fileURLToPath } from "node:url";

import { lingui } from "@lingui/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { cn } from "cn/vite";
import { defineConfig, lazyPlugins } from "vite-plus";

const workspace = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig(({ command }) => ({
  test: {
    fsModuleCache: true,
    isolate: false,
    include: ["src/**/*.test.ts"],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "base-ui",
              test: /node_modules[\\/]@base-ui[\\/]/u,
              entriesAware: true,
            },
            {
              name: "deft",
              test: /packages[\\/]deft[\\/]src[\\/]/u,
              entriesAware: true,
            },
          ],
        },
      },
    },
  },
  plugins: lazyPlugins(() => [
    tailwindcss(),
    tanstackStart({ prerender: { enabled: false } }),
    lingui({ cwd: import.meta.dirname, macroTransform: true }),
    react({ compiler: true }),
    cn({
      cwd: workspace,
      content: ["apps/web/src/**/*.{ts,tsx}"],
      out: "apps/web/src/libs/tailwind/cnTables.gen.ts",
    }),
  ]),
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  ssr: command === "build" ? { noExternal: true } : undefined,
  preview: {
    host: "127.0.0.1",
  },
  server: {
    host: "127.0.0.1",
    port: 3000,
    strictPort: true,
  },
}));
