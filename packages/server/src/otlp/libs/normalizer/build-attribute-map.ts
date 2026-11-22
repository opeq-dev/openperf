import { readAttributeText } from "../values";
import {
  ATTRIBUTE_KEY_MAX_LENGTH,
  ATTRIBUTE_MAX_COUNT,
  ATTRIBUTE_VALUE_MAX_LENGTH,
} from "./constants";

export const buildAttributeMap = (bag: Record<string, unknown>): Record<string, string> => {
  return Object.fromEntries(
    Object.entries(bag)
      .filter(([key]) => key !== "" && key.length <= ATTRIBUTE_KEY_MAX_LENGTH)
      .map(([key, value]) => [key, readAttributeText(value).slice(0, ATTRIBUTE_VALUE_MAX_LENGTH)])
      .filter(([, text]) => text !== "")
      .slice(0, ATTRIBUTE_MAX_COUNT),
  );
};
