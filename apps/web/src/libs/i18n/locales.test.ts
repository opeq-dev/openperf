import { formatter } from "@lingui/format-po";
import { describe, expect, it } from "vite-plus/test";

import { availableLocales, defaultLocale } from "./constants";

const readCatalog = async (locale: string) => {
  const filename = new URL(`./locales/${locale}.po`, import.meta.url).pathname;

  return (
    (await formatter().parse(await Bun.file(filename).text(), {
      locale,
      sourceLocale: defaultLocale,
      filename,
    })) ?? {}
  );
};

describe("locale catalogs", () => {
  it.each(availableLocales.filter((locale) => locale !== defaultLocale))(
    "should translate every message when the locale is %s",
    async (locale) => {
      expect(
        Object.values(await readCatalog(locale))
          .filter((entry) => !entry.translation)
          .map((entry) => entry.message),
      ).toEqual([]);
    },
  );
});
