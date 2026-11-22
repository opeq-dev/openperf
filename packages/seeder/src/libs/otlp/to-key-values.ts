import type { IAnyValue, IKeyValue } from "@openperf/server/otlp";

import type { Attributes, AttributeValue } from "../types";

const toAnyValue = (value: AttributeValue): IAnyValue => {
  if (typeof value === "string") {
    return { stringValue: value };
  }

  if (typeof value === "boolean") {
    return { boolValue: value };
  }

  if (typeof value === "number") {
    return Number.isInteger(value) ? { intValue: value } : { doubleValue: value };
  }

  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map((item: AttributeValue) => toAnyValue(item)) } };
  }

  return {
    kvlistValue: {
      values: Object.entries(value).map(([key, item]) => ({ key, value: toAnyValue(item) })),
    },
  };
};

export const toKeyValues = (attributes: Attributes): IKeyValue[] =>
  Object.entries(attributes).map(([key, value]) => ({ key, value: toAnyValue(value) }));
