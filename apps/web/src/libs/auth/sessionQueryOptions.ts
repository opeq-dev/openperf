import { queryOptions } from "@tanstack/react-query";

import { getSession, isUnauthorized } from "@/libs/api";

import { sessionQueryKey } from "./sessionQueryKey";

export const sessionQueryOptions = () =>
  queryOptions({
    queryKey: sessionQueryKey,
    queryFn: async () => {
      try {
        const { data } = await getSession({ throwOnError: true });
        return data ?? null;
      } catch (error) {
        if (isUnauthorized(error)) {
          return null;
        }

        throw error;
      }
    },
    refetchOnWindowFocus: true,
  });
