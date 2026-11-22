export const pickValue = (values: (null | string | undefined)[]) => values.find(Boolean) ?? null;
