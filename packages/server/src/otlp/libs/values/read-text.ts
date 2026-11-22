import { MalformedOtlpBodyError } from "../codec/malformed-otlp-body";

export const readText = (value: unknown): string => {
  if (value === undefined || value === null) {
    return "";
  }

  if (typeof value !== "string") {
    throw new MalformedOtlpBodyError();
  }

  return value;
};
