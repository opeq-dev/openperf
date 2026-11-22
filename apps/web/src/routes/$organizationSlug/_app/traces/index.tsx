import { createFileRoute } from "@tanstack/react-router";

import { tracesQuery } from "@/features/traces/api";
import { TRACES_PAGE_SIZE } from "@/features/traces/constants";
import { TracesPage } from "@/features/traces/pages";
import { traceFindAllInfiniteOptions, traceSeriesOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";
import { cursorPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/traces/")({
  ...pageQueryRoute({
    query: tracesQuery,
    load: (queryClient, params) => [
      queryClient.infiniteQuery({
        ...traceFindAllInfiniteOptions({ query: { ...params, limit: TRACES_PAGE_SIZE } }),
        ...cursorPaging,
      }),
      queryClient.query(traceSeriesOptions({ query: params })),
    ],
  }),
  component: TracesPage,
});
