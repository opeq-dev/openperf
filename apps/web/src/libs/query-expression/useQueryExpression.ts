import {
  formatExpression,
  getExpressionValues,
  hasExpressionErrors,
  normalizeExpression,
  parseExpression,
} from "./expression";
import { type QueryTextField, resolveQueryFields } from "./fields";
import { readFilters } from "./query";
import type { QueryBuilderState } from "./types";
import { useDebouncedText } from "./useDebouncedText";

export const useQueryExpression = (builder: QueryBuilderState) => {
  const fields = resolveQueryFields(builder).filter(
    (field) => field.kind === "text" || !field.select,
  );
  const defaults = formatExpression({ fields, values: readFilters({ fields, search: {} }) });

  const expression = useDebouncedText({
    value: formatExpression({ fields, values: builder.filters }),
    normalize: (text) => normalizeExpression({ fields, text }),
    validate: (text) => !hasExpressionErrors(parseExpression({ text, fields })),
    onCommit: (text) =>
      builder.setFilters(getExpressionValues({ fields, parts: parseExpression({ text, fields }) })),
  });

  return {
    ...expression,
    dirty: builder.dirty || expression.draft !== defaults,
    fields,
    search: fields.find((field): field is QueryTextField => field.kind === "text"),
    clear: () => {
      expression.reset(defaults);
      builder.reset();
    },
  };
};
