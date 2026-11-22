import { useLoaderData, useNavigate, useSearch } from "@tanstack/react-router";

import { type QueryFieldValues, serializeQuery, useQueryBuilder } from "@/libs/query-expression";
import { TIME_WINDOW_KEYS, type TimeRange, usePageTimeWindow } from "@/libs/time-window";

import { DEFAULT_TIME_RANGE } from "./constants";
import { getQueryKeys } from "./getQueryKeys";
import { toPageParams } from "./toPageParams";
import type { PageQuery, PageSearch } from "./types";
import { usePageScope } from "./usePageScope";

export const usePageQuery = <TSearch extends PageSearch>(query: PageQuery<TSearch>) => {
  const search = query.schema.parse(useSearch({ strict: false }));
  const navigate = useNavigate();

  const onChange = (patch: QueryFieldValues, options?: { replace?: boolean }) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), ...options });

  const builder = useQueryBuilder({
    fields: query.fields,
    search,
    extraKeys: TIME_WINDOW_KEYS,
    onChange,
  });

  const window = usePageTimeWindow({
    search,
    defaultRange: DEFAULT_TIME_RANGE,
    initialNow: useLoaderData({ strict: false })?.now,
  });

  const params = toPageParams({ query, search, window });

  return {
    ...builder,
    snapshot: serializeQuery({ keys: getQueryKeys(query.fields), search }),
    time: {
      ...window,
      onRangeChange: (range: TimeRange) => onChange({ range, from: undefined, to: undefined }),
      onCustomChange: (next: { from: string; to: string }) =>
        onChange({ range: undefined, from: next.from, to: next.to }),
    },
    params,
    search,
    setSearch: (patch: QueryFieldValues) => onChange(patch, { replace: true }),
    ...usePageScope(params),
  };
};
