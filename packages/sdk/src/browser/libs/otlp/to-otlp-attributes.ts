import { type Attributes, compactAttributes, type Primitive } from "../../../core";
import type { OtlpAnyValue, OtlpKeyValue } from "./types";

const toOtlpValue = (value: Primitive): OtlpAnyValue => {
  if (typeof value === "string") {
    return { stringValue: value };
  }

  if (typeof value === "boolean") {
    return { boolValue: value };
  }

  return Number.isInteger(value) ? { intValue: value } : { doubleValue: value };
};

export const toOtlpAttributes = (attributes: Attributes): OtlpKeyValue[] => {
  return Object.entries(compactAttributes(attributes)).map(([key, value]) => {
    return { key, value: toOtlpValue(value) };
  });
};
