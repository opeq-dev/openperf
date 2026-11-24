import { afterEach, setDefaultTimeout } from "bun:test";

import { transformAsync } from "@babel/core";
import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { createCompiledCatalog } from "@lingui/cli/api";
import { makeConfig } from "@lingui/conf";
import { formatter } from "@lingui/format-po";
import { plugin } from "bun";

GlobalRegistrator.register();
setDefaultTimeout(15_000);

const { cleanup } = await import("@testing-library/react");

afterEach(() => {
  cleanup();
});

const linguiConfig = makeConfig({}, { skipValidation: true });
const poFormatter = formatter();
const macroImportPattern = /@lingui\/(?:core|react)\/macro/u;

plugin({
  name: "lingui",
  setup(build) {
    build.onLoad({ filter: /\.po$/u }, async ({ path }) => {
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
