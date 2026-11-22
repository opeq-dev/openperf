import { Trans } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useIntersectionObserver } from "usehooks-ts";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { logFindAllInfiniteOptions, logSeriesOptions } from "@/libs/api";
import { usePageQuery } from "@/libs/page-query";
import { cursorPaging, getInfiniteRows } from "@/libs/react-query";
import { PageFilterBar, PageTimeRangeSelect } from "@/widgets/page-filter-bar";
import { PageFilters } from "@/widgets/page-filters";

import { logsQuery } from "../api";
import { LOGS_PAGE_SIZE } from "../constants";
import { LogListTable, LogVolume } from "../widgets";

export const LogsPage = () => {
  const builder = usePageQuery(logsQuery);
  const { data: series } = useQuery({
    ...logSeriesOptions({ query: builder.params }),
    placeholderData: keepPreviousData,
  });
  const logs = useInfiniteQuery({
    ...logFindAllInfiniteOptions({ query: { ...builder.params, limit: LOGS_PAGE_SIZE } }),
    ...cursorPaging,
    placeholderData: keepPreviousData,
  });
  const { rows, loadMore } = getInfiniteRows(logs);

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
              <Trans>Logs</Trans>
            </Breadcrumb.Current>
          </Breadcrumb.Root>
        </PageHeader>
      }
      toolbar={null}
    >
      <div className="flex flex-col gap-6">
        <LogVolume series={series} />
        <div className="flex flex-col gap-3">
          <PageFilterBar builder={builder} />
          <LogListTable pending={logs.isPending} projects={builder.projects} rows={rows} />
          <div ref={ref} />
        </div>
      </div>
    </PageLayout>
  );
};
