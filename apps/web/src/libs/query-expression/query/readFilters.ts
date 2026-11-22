import { objectify } from "radashi";

import {
  getListValue,
  getTextValue,
  type QueryFieldSchema,
  type QueryFieldValues,
} from "../fields";

interface ReadFiltersParams {
  fields: readonly QueryFieldSchema[];
  search: Record<string, unknown>;
}

export const readFilters = ({ fields, search }: ReadFiltersParams): QueryFieldValues =>
  objectify(
    fields,
    (field) => field.name,
    (field) => {
      if (field.kind === "text") {
        return getTextValue(search, field.name);
      }

      return search[field.name] === undefined
        ? [...(field.defaultValues ?? [])]
        : getListValue(search, field.name);
    },
  );
