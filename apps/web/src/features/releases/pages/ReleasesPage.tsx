import { Plural, Trans } from "@lingui/react/macro";
import { Breadcrumb, DialogConfirm } from "@openperf/deft";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useIntersectionObserver } from "usehooks-ts";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import { releaseFindAllInfiniteOptions } from "@/libs/api";
import { usePageQuery } from "@/libs/page-query";
import { getInfiniteRows, offsetPaging } from "@/libs/react-query";
import { PageFilterBar, PageTimeRangeSelect } from "@/widgets/page-filter-bar";
import { PageFilters } from "@/widgets/page-filters";

import { releasesQuery } from "../api";
import { RELEASES_PAGE_SIZE } from "../constants";
import { useReleaseDeletion } from "../hooks";
import { ReleaseListTable } from "../widgets";

export const ReleasesPage = () => {
  const builder = usePageQuery(releasesQuery);
  const releases = useInfiniteQuery({
    ...releaseFindAllInfiniteOptions({ query: { ...builder.params, limit: RELEASES_PAGE_SIZE } }),
    ...offsetPaging,
  });
  const { rows, total, loadMore } = getInfiniteRows(releases);
  const deletion = useReleaseDeletion();

  const { ref } = useIntersectionObserver({
    rootMargin: "0px 0px 240px 0px",
    onChange: (visible) => {
      if (visible) {
        loadMore();
      }
    },
  });

  return (
    <>
      <PageLayout
        aside={<PageFilters builder={builder} />}
        header={
          <PageHeader actions={<PageTimeRangeSelect time={builder.time} />}>
            <Breadcrumb.Root>
              <Breadcrumb.Current>
                <Trans>Releases</Trans>
              </Breadcrumb.Current>
            </Breadcrumb.Root>
            {!releases.isPending && (
              <span className="text-body-sm text-subtle tabular-nums">
                <Plural one="# release" other="# releases" value={total} />
              </span>
            )}
          </PageHeader>
        }
        toolbar={null}
      >
        <div className="flex flex-col gap-3">
          <PageFilterBar builder={builder} />
          <ReleaseListTable
            deletion={deletion}
            pending={releases.isPending}
            projects={builder.projects}
            rows={rows}
          />
          <div ref={ref} />
        </div>
      </PageLayout>
      <DialogConfirm handle={deletion.handle} pending={deletion.pending} />
    </>
  );
};
