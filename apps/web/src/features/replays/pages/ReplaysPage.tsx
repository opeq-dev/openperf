import { Trans } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useIntersectionObserver } from "usehooks-ts";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { replayFindAllInfiniteOptions } from "@/libs/api";
import { usePageQuery } from "@/libs/page-query";
import { cursorPaging, getInfiniteRows } from "@/libs/react-query";
import { PageFilterBar, PageTimeRangeSelect } from "@/widgets/page-filter-bar";
import { PageFilters } from "@/widgets/page-filters";

import { replaysQuery } from "../api";
import { REPLAYS_PAGE_SIZE } from "../constants";
import { ReplayListTable } from "../widgets";

export const ReplaysPage = () => {
  const builder = usePageQuery(replaysQuery);
  const replays = useInfiniteQuery({
    ...replayFindAllInfiniteOptions({ query: { ...builder.params, limit: REPLAYS_PAGE_SIZE } }),
    ...cursorPaging,
    placeholderData: keepPreviousData,
  });
  const { rows, loadMore } = getInfiniteRows(replays);

  const { ref } = useIntersectionObserver({
    rootMargin: "0px 0px 240px 0px",
    onChange: (visible) => {
      if (visible) {
        loadMore();
      }
    },
  });

  return (
    <PageLayout
      aside={<PageFilters builder={builder} />}
      header={
        <PageHeader actions={<PageTimeRangeSelect time={builder.time} />}>
          <Breadcrumb.Root>
            <Breadcrumb.Current>
              <Trans>Replays</Trans>
            </Breadcrumb.Current>
          </Breadcrumb.Root>
        </PageHeader>
      }
      toolbar={null}
    >
      <div className="flex flex-col gap-3">
        <PageFilterBar builder={builder} />
        <ReplayListTable pending={replays.isPending} projects={builder.projects} rows={rows} />
        <div ref={ref} />
      </div>
    </PageLayout>
  );
};
