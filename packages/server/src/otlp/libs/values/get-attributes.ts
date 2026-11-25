import type { IKeyValue } from "../../wire";
import { MalformedOtlpBodyError } from "../codec/malformed-otlp-body";
import { readAnyValue } from "./read-any-value";

export const getAttributes = (list: IKeyValue[] | null | undefined): Record<string, unknown> => {
  const bag: Record<string, unknown> = {};

  if (list === undefined || list === null) {
    return bag;
  }

  if (!Array.isArray(list)) {
    throw new MalformedOtlpBodyError();
  }

  for (const entry of list) {
    if (typeof entry !== "object" || entry === null) {
      throw new MalformedOtlpBodyError();
    }

    const value = readAnyValue(entry.value);

    if (entry.key === "__proto__") {
      Object.defineProperty(bag, entry.key, {
        value,
        configurable: true,
        enumerable: true,
        writable: true,
      });
    } else {
      bag[entry.key] = value;
    }
  }

  return bag;
};
