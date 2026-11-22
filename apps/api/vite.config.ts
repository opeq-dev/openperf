import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    isolate: false,
    include: ["src/**/*.test.ts"],
    exclude: ["src/**/*.integration.test.ts"],
  },
});
