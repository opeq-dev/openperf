import { createFileRoute, retainSearchParams } from "@tanstack/react-router";
import { z } from "zod";

import { ReplayPage, ReplayPageFallback } from "@/features/replays/pages";
import { replayFindOneOptions } from "@/libs/api";
import { resolveLoaderScope, RETAINED_SEARCH_KEYS, scopeSearchSchema } from "@/libs/page-query";

export const Route = createFileRoute("/$organizationSlug/_app/replays/$sessionId")({
  validateSearch: scopeSearchSchema.extend({
    t: z.number().int().min(0).optional().catch(undefined),
  }),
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
      ...replayFindOneOptions({ path: { sessionId: params.sessionId } }),
      staleTime: "static",
    });
  },
  remountDeps: ({ params }) => params,
  errorComponent: ReplayPageFallback,
  component: ReplayPage,
});
