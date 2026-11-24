import { afterEach } from "bun:test";

import type { transformAsync } from "@babel/core";
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import type { createCompiledCatalog } from "@lingui/cli/api";
import type { makeConfig } from "@lingui/conf";
import type { formatter } from "@lingui/format-po";
import { plugin } from "bun";

export const nativeFetchGlobals = {
  AbortSignal: globalThis.AbortSignal,
  Headers: globalThis.Headers,
  Request: globalThis.Request,
  Response: globalThis.Response,
};

GlobalRegistrator.register();

const { cleanup } = await import("@testing-library/react");

afterEach(() => {
  cleanup();
});

const macroImportPattern = /@lingui\/(?:core|react)\/macro/u;

let linguiToolsPromise:
  | Promise<{
      createCompiledCatalog: typeof createCompiledCatalog;
      linguiConfig: ReturnType<typeof makeConfig>;
      poFormatter: ReturnType<typeof formatter>;
      transformAsync: typeof transformAsync;
    }>
  | undefined;

const loadLinguiTools = () => {
  linguiToolsPromise ??= Promise.all([
    import("@babel/core"),
    import("@lingui/cli/api"),
    import("@lingui/conf"),
    import("@lingui/format-po"),
  ]).then(([babel, cliApi, conf, formatPo]) => ({
    createCompiledCatalog: cliApi.createCompiledCatalog,
    linguiConfig: conf.makeConfig({}, { skipValidation: true }),
    poFormatter: formatPo.formatter(),
    transformAsync: babel.transformAsync,
  }));

  return linguiToolsPromise;
};

plugin({
  name: "lingui",
  setup(build) {
    build.onLoad({ filter: /\.po$/u }, async ({ path }) => {
      const { createCompiledCatalog, poFormatter } = await loadLinguiTools();
      const locale = path.split("/").at(-1)?.replace(/\.po$/u, "") ?? "en";
      const parsed = await poFormatter.parse(await Bun.file(path).text(), {
        filename: path,
        locale,
        sourceLocale: "en",
      });
      const messages = Object.fromEntries(
        Object.entries(parsed).map(([key, entry]) => [
          key,
          entry.translation !== undefined && entry.translation !== ""
            ? entry.translation
            : (entry.message ?? key),
        ]),
      );
      const { source } = createCompiledCatalog(locale, messages, { namespace: "es" });
      return { contents: source, loader: "js" };
    });

    build.onLoad(
      { filter: /\/(?:apps\/web|packages\/deft)\/src\/.*\.tsx?$/u },
      async ({ path }) => {
        const loader = path.endsWith(".tsx") ? "tsx" : "ts";
        const source = await Bun.file(path).text();
        if (!macroImportPattern.test(source)) {
          return { contents: source, loader };
        }
        const { linguiConfig, transformAsync } = await loadLinguiTools();
        const result = await transformAsync(source, {
          filename: path,
          configFile: false,
          babelrc: false,
          parserOpts: { plugins: ["typescript", "jsx"] },
          plugins: [["@lingui/babel-plugin-lingui-macro", { linguiConfig }]],
        });
        return {
          contents: result?.code ?? source,
          loader,
        };
      },
    );
  },
});
