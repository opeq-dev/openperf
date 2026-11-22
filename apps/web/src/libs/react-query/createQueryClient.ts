import type { I18n } from "@lingui/core";
import { toastManager } from "@openperf/deft";
import {
  hashKey,
  MutationCache,
  QueryCache,
  QueryClient,
  type QueryFilters,
} from "@tanstack/react-query";

import { isUnauthorized } from "@/libs/api";
import { getAuthErrorMessage, refreshSession, sessionQueryKey } from "@/libs/auth";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      errorTitle?: string;
      invalidates?: QueryFilters;
      refetches?: QueryFilters;
      successToast?: { description?: string; id?: string; title: string };
    };
  }
}

const stripBaseUrl = (key: readonly unknown[]): readonly unknown[] => {
  const head = key[0];

  if (head !== null && typeof head === "object") {
    return [{ ...head, baseUrl: undefined }, ...key.slice(1)];
  }

  return key;
};

const verifySession = (queryClient: QueryClient, error: unknown) => {
  if (isUnauthorized(error)) {
    void refreshSession(queryClient).catch(() => undefined);
  }
};

export const createQueryClient = (i18n: I18n) => {
  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => verifySession(queryClient, error),
      onSuccess: (data, query) => {
        if (
          data === null &&
          query === queryClient.getQueryCache().find({ queryKey: sessionQueryKey, exact: true })
        ) {
          queryClient.removeQueries({ predicate: (other) => other !== query });
        }
      },
    }),
    mutationCache: new MutationCache({
      onSuccess: async (...[, , , mutation]) => {
        if (mutation.meta?.invalidates) {
          await queryClient.invalidateQueries(mutation.meta.invalidates);
        }

        if (mutation.meta?.refetches) {
          await queryClient.refetchQueries(mutation.meta.refetches);
        }

        if (mutation.meta?.successToast) {
          toastManager.add(mutation.meta.successToast);
        }
      },
      onError: (...[error, , , mutation]) => {
        verifySession(queryClient, error);
        const title = mutation.meta?.errorTitle;

        if (title) {
          toastManager.add({
            id: `mutation-error:${title}`,
            title,
            description: getAuthErrorMessage(error, i18n),
            type: "danger",
          });
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        refetchOnWindowFocus: false,
        retry: false,
        queryKeyHashFn: (key) => hashKey(stripBaseUrl(key)),
      },
    },
  });

  return queryClient;
};
