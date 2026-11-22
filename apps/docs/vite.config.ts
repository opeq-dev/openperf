import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    fsModuleCache: true,
    isolate: false,
    include: ["src/**/*.test.ts"],
  },
});
