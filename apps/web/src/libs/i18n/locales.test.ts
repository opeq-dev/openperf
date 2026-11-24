import { describe, expect, it } from "bun:test";
import { readFile } from "node:fs/promises";

import { formatter } from "@lingui/format-po";

import { availableLocales, defaultLocale } from "./constants";

const readCatalog = async (locale: string) => {
  const filename = new URL(`./locales/${locale}.po`, import.meta.url).pathname;

  return (
    (await formatter().parse(await readFile(filename, "utf8"), {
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
