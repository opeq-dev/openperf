import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader } from "@tanstack/react-start/server";

import { parseCookie } from "@/libs/cookie";
import { LOCALE_COOKIE, parseAcceptLanguage, resolveLocale } from "@/libs/i18n";

export const readLocale = createIsomorphicFn()
  .server(() =>
    resolveLocale([
      getCookie(LOCALE_COOKIE),
      ...parseAcceptLanguage(getRequestHeader("accept-language")),
    ]),
  )
  .client(() =>
    resolveLocale([document.documentElement.lang, parseCookie(document.cookie, LOCALE_COOKIE)]),
  );
