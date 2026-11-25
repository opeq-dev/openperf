import { objectify } from "radashi";

import type { IAnyValue } from "../../wire";
import { readList } from "./read-list";

const MAX_VALUE_DEPTH = 32;

const readValue = (value: IAnyValue | undefined, depth: number): unknown => {
  if (!value || depth > MAX_VALUE_DEPTH) {
    return undefined;
  }

  if (value.stringValue !== undefined && value.stringValue !== null) {
    return value.stringValue;
  }

  if (value.boolValue !== undefined && value.boolValue !== null) {
    return value.boolValue;
  }

  if (value.intValue !== undefined && value.intValue !== null) {
    return value.intValue;
  }

  if (value.doubleValue !== undefined && value.doubleValue !== null) {
    return value.doubleValue;
  }

  if (value.bytesValue !== undefined) {
    return value.bytesValue;
  }

  if (value.arrayValue) {
    return readList(value.arrayValue.values).map((item) => readValue(item, depth + 1));
  }

  if (value.kvlistValue) {
    return objectify(
      readList(value.kvlistValue.values),
      (entry) => entry.key,
      (entry) => readValue(entry.value, depth + 1),
    );
  }

  return undefined;
};

export const readAnyValue = (value: IAnyValue | undefined): unknown => readValue(value, 0);
