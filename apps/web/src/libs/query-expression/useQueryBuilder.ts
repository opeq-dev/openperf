import type { QueryFieldSchema, QueryFieldValues } from "./fields";
import { normalizeFilterValue, readFilters, serializeQuery } from "./query";
import type { QueryBuilderState } from "./types";

interface UseQueryBuilderParams<TSearch extends Record<string, unknown>> {
  extraKeys?: readonly string[];
  fields: readonly QueryFieldSchema<keyof TSearch & string>[];
  onChange: (patch: QueryFieldValues, options?: { replace?: boolean }) => void;
  search: TSearch;
}

export const useQueryBuilder = <TSearch extends Record<string, unknown>>({
  fields,
  search,
  extraKeys = [],
  onChange,
}: UseQueryBuilderParams<TSearch>): QueryBuilderState => {
  const keys = [...fields.map((field) => field.name), ...extraKeys];

  return {
    fields,
    filters: readFilters({ fields, search }),
    dirty: Object.keys(serializeQuery({ keys, search })).length > 0,
    setFilters: (values) =>
      onChange(
        Object.fromEntries(
          fields
            .filter((field) => field.name in values)
            .map((field) => [
              field.name,
              normalizeFilterValue({ field, value: values[field.name] ?? [] }),
            ]),
        ),
        { replace: true },
      ),
    reset: () => onChange(Object.fromEntries(keys.map((key) => [key, undefined]))),
  };
};
