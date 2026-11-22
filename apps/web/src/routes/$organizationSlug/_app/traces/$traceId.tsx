import { createFileRoute, retainSearchParams } from "@tanstack/react-router";

import { TracePage, TracePageFallback } from "@/features/traces/pages";
import { traceFindOneOptions } from "@/libs/api";
import {
  resolveLoaderScope,
  RETAINED_SEARCH_KEYS,
  scopeSearchSchema,
  searchString,
} from "@/libs/page-query";

export const Route = createFileRoute("/$organizationSlug/_app/traces/$traceId")({
  validateSearch: scopeSearchSchema.extend({ span: searchString }),
  search: { middlewares: [retainSearchParams(RETAINED_SEARCH_KEYS)] },
  loaderDeps: ({ search: { projectIds } }) => ({ projectIds }),
  loader: async ({ context, deps, params }) => {
    const scope = await resolveLoaderScope({
      queryClient: context.queryClient,
      search: deps,
    });

    if (!scope) {
      return;
    }

    await context.queryClient.query({
      ...traceFindOneOptions({
        path: { traceId: params.traceId },
        query: { projectIds: deps.projectIds },
      }),
      staleTime: "static",
    });
  },
  errorComponent: TracePageFallback,
  component: TracePage,
});
