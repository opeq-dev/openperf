import { readAttributeText } from "../values";
import {
  ATTRIBUTE_KEY_MAX_LENGTH,
  ATTRIBUTE_MAX_COUNT,
  ATTRIBUTE_VALUE_MAX_LENGTH,
} from "./constants";

export const buildAttributeMap = (bag: Record<string, unknown>): Record<string, string> => {
  const map: Record<string, string> = {};
  let count = 0;

  for (const key of Object.keys(bag)) {
    if (count === ATTRIBUTE_MAX_COUNT) {
      break;
    }

    if (key === "" || key.length > ATTRIBUTE_KEY_MAX_LENGTH) {
      continue;
    }

    const value = readAttributeText(bag[key]).slice(0, ATTRIBUTE_VALUE_MAX_LENGTH);

    if (value === "") {
      continue;
    }

    count += 1;

    if (key === "__proto__") {
      Object.defineProperty(map, key, {
        value,
        configurable: true,
        enumerable: true,
        writable: true,
      });
    } else {
      map[key] = value;
    }
  }

  return map;
};
