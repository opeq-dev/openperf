import { getListValue, getTextValue, type QueryField, type QueryFieldValues } from "../fields";
import { quoteToken } from "./quoteToken";

interface FormatExpressionParams {
  fields: readonly QueryField[];
  values: QueryFieldValues;
}

export const formatExpression = ({ fields, values }: FormatExpressionParams) =>
  fields
    .flatMap((field) => {
      if (field.kind === "text") {
        const value = getTextValue(values, field.name);
        return value ? [`${field.name}:${quoteToken(value)}`] : [];
      }

      const rank = (value: string) => {
        const index = field.options.findIndex((item) => item.value === value);
        return index === -1 ? field.options.length : index;
      };

      const tokens = getListValue(values, field.name)
        .toSorted((left, right) => rank(left) - rank(right))
        .map((value) => quoteToken(value));

      return tokens.length > 0 ? [`${field.name}:${tokens.join(",")}`] : [];
    })
    .join(" ");
