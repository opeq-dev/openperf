import { setupI18n } from "@lingui/core";

import { loadCatalog } from "./loadCatalog";

export const createI18n = async (locale: string) =>
  setupI18n({ locale, messages: { [locale]: await loadCatalog(locale) } });
