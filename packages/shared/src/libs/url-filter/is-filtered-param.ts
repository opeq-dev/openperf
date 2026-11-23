import {
  FILTERED_PARAM_NAMES,
  FILTERED_PARAM_STEM_PATTERN,
  FILTERED_PARAM_WORDS,
} from "./constants";

export interface IsFilteredParamParams {
  filteredQueryParams: null | readonly string[];
  name: string;
}

const decodeName = (name: string) => {
  try {
    return decodeURIComponent(name.replaceAll("+", " "));
  } catch {
    return name;
  }
};

export const isFilteredParam = ({ filteredQueryParams, name }: IsFilteredParamParams) => {
  const decoded = decodeName(name);
  const lowered = decoded.toLowerCase();

  if (filteredQueryParams) {
    return filteredQueryParams.includes(lowered);
  }

  return (
    FILTERED_PARAM_NAMES.has(lowered) ||
    FILTERED_PARAM_STEM_PATTERN.test(lowered) ||
    decoded
      .replaceAll(/([a-z0-9])([A-Z])/gu, "$1 $2")
      .replaceAll(/([A-Z]+)([A-Z][a-z])/gu, "$1 $2")
      .toLowerCase()
      .split(/[^a-z0-9]+/u)
      .some((word) => FILTERED_PARAM_WORDS.has(word))
  );
};
