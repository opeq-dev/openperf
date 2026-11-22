import { LINE_MAX_LENGTH } from "../../constants";
import type { StackLine } from "../../types";

export const toStackLines = (stack: string): StackLine[] => {
  return stack.split("\n").map((raw) => ({
    raw,
    text: raw.length > LINE_MAX_LENGTH ? "" : raw.trimEnd(),
  }));
};
