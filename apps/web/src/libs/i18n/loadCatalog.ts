import type { Messages } from "@lingui/core";

import { defaultLocale } from "./constants";

const catalogLoaders: Record<string, () => Promise<{ messages: Messages }>> = {
  en: () => import("./locales/en.po"),
  ru: () => import("./locales/ru.po"),
};

export const loadCatalog = async (locale: string) => {
  const load = catalogLoaders[locale] ?? catalogLoaders[defaultLocale];

  return load ? (await load()).messages : {};
};
