import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    name: "@openperf/e2e",
    include: ["src/**/*.e2e.test.ts"],
    globalSetup: ["src/testing/setup-e2e.ts"],
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
