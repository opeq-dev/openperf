const BROWSERS = [
  ["Edge", /Edg(?:e|A|iOS)?\//u],
  ["Opera", /OPR\//u],
  ["Firefox", /(?:Firefox|FxiOS)\//u],
  ["Chrome", /(?:Chrome|CriOS)\//u],
  ["Safari", /Version\/[\d.]+.*Safari\//u],
] as const;

const SYSTEMS = [
  ["iOS", /iPhone|iPad|iPod/u],
  ["Android", /Android/u],
  ["Windows", /Windows/u],
  ["macOS", /Mac OS X|Macintosh/u],
  ["Linux", /Linux/u],
] as const;

export const parseUserAgent = (userAgent: null | string | undefined) => ({
  browser: BROWSERS.find(([, pattern]) => pattern.test(userAgent ?? ""))?.[0],
  system: SYSTEMS.find(([, pattern]) => pattern.test(userAgent ?? ""))?.[0],
});
