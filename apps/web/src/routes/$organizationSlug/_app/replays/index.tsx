import { createFileRoute } from "@tanstack/react-router";

import { replaysQuery } from "@/features/replays/api";
import { REPLAYS_PAGE_SIZE } from "@/features/replays/constants";
import { ReplaysPage } from "@/features/replays/pages";
import { replayFindAllInfiniteOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";
import { cursorPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/replays/")({
  ...pageQueryRoute({
    query: replaysQuery,
    load: (queryClient, params) => [
      queryClient.infiniteQuery({
        ...replayFindAllInfiniteOptions({ query: { ...params, limit: REPLAYS_PAGE_SIZE } }),
        ...cursorPaging,
      }),
    ],
  }),
  component: ReplaysPage,
});
