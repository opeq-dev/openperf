export const getRoute = (url: URL): string => {
  return url.pathname + (/^#!?\/[^?#]*/u.exec(url.hash)?.[0] ?? "");
};
