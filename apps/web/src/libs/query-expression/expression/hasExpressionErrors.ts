import type { ExpressionPart } from "./types";

export const hasExpressionErrors = (parts: readonly ExpressionPart[]) =>
  parts.some((part) => {
    if (part.kind === "filter") {
      return part.duplicate || part.values.some((item) => item.status === "invalid");
    }

    return part.kind !== "space";
  });
