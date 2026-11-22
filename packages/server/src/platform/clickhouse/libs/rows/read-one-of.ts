import { readScalarText } from "./read-scalar-text";

export const readOneOf = <Value extends string>(
  values: readonly Value[],
  value: unknown,
): undefined | Value => {
  const candidate = readScalarText(value);
  return values.find((item) => item === candidate);
};
