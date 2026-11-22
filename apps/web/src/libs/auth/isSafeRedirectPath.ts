export const isSafeRedirectPath = (value: string) =>
  URL.parse(value, "https://openperf.invalid")?.origin === "https://openperf.invalid";
