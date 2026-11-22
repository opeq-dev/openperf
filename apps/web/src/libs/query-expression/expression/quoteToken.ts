export const quoteToken = (value: string) =>
  value === "" || /[\s,":]/u.test(value)
    ? `"${value.replaceAll(/["\\]/gu, String.raw`\$&`)}"`
    : value;
