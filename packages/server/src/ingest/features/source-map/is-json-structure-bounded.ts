import { JSON_CONTAINER_LIMIT, JSON_ELEMENT_LIMIT } from "./constants";

const QUOTE = 34;
const COMMA = 44;
const OPEN_BRACKET = 91;
const BACKSLASH = 92;
const OPEN_BRACE = 123;

export const isJsonStructureBounded = (raw: string) => {
  let containers = 0;
  let elements = 0;
  let isInString = false;

  for (let index = 0; index < raw.length; index += 1) {
    const code = raw.codePointAt(index);

    if (isInString) {
      if (code === BACKSLASH) {
        index += 1;
      } else if (code === QUOTE) {
        isInString = false;
      }
    } else if (code === QUOTE) {
      isInString = true;
    } else if (code === OPEN_BRACE || code === OPEN_BRACKET) {
      containers += 1;
    } else if (code === COMMA) {
      elements += 1;
    }
  }

  return containers <= JSON_CONTAINER_LIMIT && elements <= JSON_ELEMENT_LIMIT;
};
