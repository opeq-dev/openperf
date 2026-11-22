import { type QueryFieldSchema, readFilters } from "@/libs/query-expression";

interface ToQueryParamsParams<TSearch extends Record<string, unknown>> {
  fields: readonly QueryFieldSchema<keyof TSearch & string>[];
  search: TSearch;
  window: { from: string; to: string };
}

export const toQueryParams = <TSearch extends Record<string, unknown>>({
  fields,
  search,
  window,
}: ToQueryParamsParams<TSearch>) => {
  const values = readFilters({ fields, search });

  return {
    from: window.from,
    to: window.to,
    ...fields.reduce<Partial<TSearch>>((params, field) => {
      const value = values[field.name];
      return value?.length ? Object.assign(params, { [field.name]: value }) : params;
    }, {}),
  };
};
