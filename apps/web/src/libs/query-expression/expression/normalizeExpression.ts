import type { QueryField } from "../fields";
import { formatExpression } from "./formatExpression";
import { getExpressionValues } from "./getExpressionValues";
import { parseExpression } from "./parseExpression";

interface NormalizeExpressionParams {
  fields: readonly QueryField[];
  text: string;
}

export const normalizeExpression = ({ fields, text }: NormalizeExpressionParams) =>
  formatExpression({
    fields,
    values: getExpressionValues({ fields, parts: parseExpression({ text, fields }) }),
  });
