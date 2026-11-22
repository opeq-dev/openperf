import { isBrowserExtensionFile } from "@openperf/stacktrace/javascript";

import { DEFAULT_URL_PREFIX } from "./constants";

const decodePathname = (pathname: string) => {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
};

export const getSourceMapCandidates = (file: string) => {
  const url =
    /^[a-z][a-z0-9+.-]*:\/\//iu.test(file) && !isBrowserExtensionFile(file)
      ? URL.parse(file)
      : null;

  if (!url) {
    return [];
  }

  const pathname = decodePathname(url.pathname);

  return [`${url.protocol}//${url.host}${pathname}`, `${DEFAULT_URL_PREFIX}${pathname.slice(1)}`];
};
