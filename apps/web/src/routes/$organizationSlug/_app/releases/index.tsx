import { createFileRoute } from "@tanstack/react-router";

import { releasesQuery } from "@/features/releases/api";
import { RELEASES_PAGE_SIZE } from "@/features/releases/constants";
import { ReleasesPage } from "@/features/releases/pages";
import { releaseFindAllInfiniteOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";
import { offsetPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/releases/")({
  ...pageQueryRoute({
    query: releasesQuery,
    load: (queryClient, params) => [
      queryClient.infiniteQuery({
        ...releaseFindAllInfiniteOptions({ query: { ...params, limit: RELEASES_PAGE_SIZE } }),
        ...offsetPaging,
      }),
    ],
  }),
  component: ReleasesPage,
});
