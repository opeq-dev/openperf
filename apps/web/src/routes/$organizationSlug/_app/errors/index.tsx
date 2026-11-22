import { createFileRoute } from "@tanstack/react-router";
import { omit } from "radashi";

import { errorsQuery } from "@/features/errors/api";
import { ERROR_GROUPS_PAGE_SIZE } from "@/features/errors/constants";
import { ErrorsPage } from "@/features/errors/pages";
import {
  errorFindAllInfiniteOptions,
  errorFindSeriesOptions,
  releaseFindVersionsOptions,
} from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";
import { offsetPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/errors/")({
  ...pageQueryRoute({
    query: errorsQuery,
    load: (queryClient, params) => [
      queryClient.infiniteQuery({
        ...errorFindAllInfiniteOptions({ query: { ...params, limit: ERROR_GROUPS_PAGE_SIZE } }),
        ...offsetPaging,
      }),
      queryClient.query(errorFindSeriesOptions({ query: omit(params, ["sort", "order"]) })),
      queryClient.query(releaseFindVersionsOptions({ query: { projectIds: params.projectIds } })),
    ],
  }),
  component: ErrorsPage,
});
