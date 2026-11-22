import { makeConfig } from "@lingui/conf";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    fsModuleCache: true,
    isolate: false,
    include: ["src/**/*.test.ts"],
  },
  plugins: [
    babel({
      cwd: import.meta.dirname,
      plugins: [
        [
          "@lingui/babel-plugin-lingui-macro",
          { linguiConfig: makeConfig({}, { skipValidation: true }) },
        ],
      ],
    }),
  ],
});
