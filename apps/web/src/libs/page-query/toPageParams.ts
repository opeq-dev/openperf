import { getQueryKeys } from "./getQueryKeys";
import { toQueryParams } from "./toQueryParams";
import type { PageQuery, PageSearch } from "./types";

interface ToPageParamsParams<TSearch extends PageSearch> {
  query: Pick<PageQuery<TSearch>, "fields" | "keys">;
  search: TSearch;
  window: { from: string; to: string };
}

export const toPageParams = <TSearch extends PageSearch>({
  query,
  search,
  window,
}: ToPageParamsParams<TSearch>) => {
  const fieldKeys = new Set(getQueryKeys(query.fields));

  return {
    ...toQueryParams({ fields: query.fields, search, window }),
    ...query.keys
      .filter((key) => !fieldKeys.has(key))
      .reduce<Partial<TSearch>>((params, key) => Object.assign(params, { [key]: search[key] }), {}),
  };
};
