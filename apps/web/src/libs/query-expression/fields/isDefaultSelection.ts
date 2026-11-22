export const isDefaultSelection = (
  values: readonly string[],
  defaults: readonly string[] | undefined,
) =>
  defaults === undefined
    ? values.length === 0
    : values.length === defaults.length && values.every((value) => defaults.includes(value));
