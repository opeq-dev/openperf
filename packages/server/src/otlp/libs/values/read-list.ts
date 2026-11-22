import { MalformedOtlpBodyError } from "../codec/malformed-otlp-body";

export const readList = <T extends object>(list: null | T[] | undefined): T[] => {
  if (list === undefined || list === null) {
    return [];
  }

  if (!Array.isArray(list) || list.some((item) => typeof item !== "object" || item === null)) {
    throw new MalformedOtlpBodyError();
  }

  return list;
};
