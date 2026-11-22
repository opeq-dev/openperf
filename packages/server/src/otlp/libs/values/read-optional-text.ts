import { readAttributeText } from "./read-attribute-text";

export const readOptionalText = (value: unknown): null | string => {
  const text = readAttributeText(value);
  return text === "" ? null : text;
};
