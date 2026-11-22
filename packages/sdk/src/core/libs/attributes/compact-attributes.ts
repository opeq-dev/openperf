import type { Attributes, Primitive } from "../../types";

export const compactAttributes = (values: Record<string, unknown>): Attributes => {
  return Object.fromEntries(
    Object.entries(values).filter(
      (entry): entry is [string, Primitive] =>
        ["boolean", "number", "string"].includes(typeof entry[1]) && entry[1] !== "",
    ),
  );
};
