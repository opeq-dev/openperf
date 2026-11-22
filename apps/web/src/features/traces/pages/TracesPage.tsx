import { Trans } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useIntersectionObserver } from "usehooks-ts";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { traceFindAllInfiniteOptions, traceSeriesOptions } from "@/libs/api";
import { usePageQuery } from "@/libs/page-query";
import { cursorPaging, getInfiniteRows } from "@/libs/react-query";
import { PageFilterBar, PageTimeRangeSelect } from "@/widgets/page-filter-bar";
import { PageFilters } from "@/widgets/page-filters";

import { tracesQuery } from "../api";
import { TRACES_PAGE_SIZE } from "../constants";
import { TraceListTable, TraceVolume } from "../widgets";

export const TracesPage = () => {
  const builder = usePageQuery(tracesQuery);
  const { data: series } = useQuery({
    ...traceSeriesOptions({ query: builder.params }),
    placeholderData: keepPreviousData,
  });
  const traces = useInfiniteQuery({
    ...traceFindAllInfiniteOptions({ query: { ...builder.params, limit: TRACES_PAGE_SIZE } }),
    ...cursorPaging,
    placeholderData: keepPreviousData,
  });
  const { rows, loadMore } = getInfiniteRows(traces);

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
              <Trans>Traces</Trans>
            </Breadcrumb.Current>
          </Breadcrumb.Root>
        </PageHeader>
      }
      toolbar={null}
    >
      <div className="flex flex-col gap-6">
        <TraceVolume series={series} />
        <div className="flex flex-col gap-3">
          <PageFilterBar builder={builder} />
          <TraceListTable pending={traces.isPending} projects={builder.projects} rows={rows} />
          <div ref={ref} />
        </div>
      </div>
    </PageLayout>
  );
};
