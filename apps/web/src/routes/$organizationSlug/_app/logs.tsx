import { createFileRoute } from "@tanstack/react-router";

import { logsQuery } from "@/features/logs/api";
import { LOGS_PAGE_SIZE } from "@/features/logs/constants";
import { LogsPage } from "@/features/logs/pages";
import { logFindAllInfiniteOptions, logSeriesOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";
import { cursorPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/logs")({
  ...pageQueryRoute({
    query: logsQuery,
    load: (queryClient, params) => [
      queryClient.infiniteQuery({
        ...logFindAllInfiniteOptions({ query: { ...params, limit: LOGS_PAGE_SIZE } }),
        ...cursorPaging,
      }),
      queryClient.query(logSeriesOptions({ query: params })),
    ],
  }),
  component: LogsPage,
});
