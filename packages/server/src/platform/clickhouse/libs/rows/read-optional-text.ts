import { readScalarText } from "./read-scalar-text";

export const readOptionalText = (value: unknown): null | string => {
  const candidate = readScalarText(value);
  return candidate === "" ? null : candidate;
};
