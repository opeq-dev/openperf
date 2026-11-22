import {
  hashKey,
  keepPreviousData,
  type QueryKey,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { useState } from "react";

import { isNotFound } from "@/libs/api";

interface UseRetainOnNotFoundParams<TData, TError, TQueryKey extends QueryKey> {
  entity: QueryKey;
  options: UseQueryOptions<TData, TError, TData, TQueryKey>;
}

export const useRetainOnNotFound = <TData, TError, TQueryKey extends QueryKey>({
  entity,
  options,
}: UseRetainOnNotFoundParams<TData, TError, TQueryKey>) => {
  const key = hashKey(entity);
  const [retained, setRetained] = useState<{ data: TData; key: string }>();
  const fallback = retained?.key === key ? retained.data : undefined;
  const query = useQuery({
    ...options,
    placeholderData: keepPreviousData,
    throwOnError: (error) => !isNotFound(error) || fallback === undefined,
  });

  if (
    query.data !== undefined &&
    !query.isPlaceholderData &&
    (query.data !== retained?.data || key !== retained.key)
  ) {
    setRetained({ data: query.data, key });
  }

  const missing = query.isError && isNotFound(query.error);

  return { data: query.data ?? (missing ? fallback : undefined), missing };
};
