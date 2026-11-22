import { objectify } from "radashi";

import type { IAnyValue } from "../../wire";
import { readList } from "./read-list";

export const readAnyValue = (value: IAnyValue | undefined): unknown => {
  if (!value) {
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
    return readList(value.arrayValue.values).map((item) => readAnyValue(item));
  }

  if (value.kvlistValue) {
    return objectify(
      readList(value.kvlistValue.values),
      (entry) => entry.key,
      (entry) => readAnyValue(entry.value),
    );
  }

  return undefined;
};
