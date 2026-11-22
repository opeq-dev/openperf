import { objectify, unique } from "radashi";

import type { QueryField, QueryFieldValues } from "../fields";
import type { ExpressionFilterPart, ExpressionPart } from "./types";

interface GetExpressionValuesParams {
  fields: readonly QueryField[];
  parts: readonly ExpressionPart[];
}

export const getExpressionValues = ({
  fields,
  parts,
}: GetExpressionValuesParams): QueryFieldValues =>
  objectify(
    fields,
    (field) => field.name,
    (field) => {
      const values = parts
        .filter(
          (part): part is ExpressionFilterPart =>
            part.kind === "filter" && !part.duplicate && part.field.name === field.name,
        )
        .flatMap((part) => part.values);

      if (field.kind === "text") {
        return values[0]?.value.trim() ?? "";
      }

      return unique(
        values.flatMap((item) => {
          if (item.option) {
            return [item.option.value];
          }

          return item.status === "valid" ? [item.value] : [];
        }),
      );
    },
  );
