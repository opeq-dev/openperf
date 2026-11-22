import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { omit } from "radashi";
import { useIntersectionObserver } from "usehooks-ts";

import { PageHeader } from "@/components/page-header";
import { PageLayout } from "@/components/page-layout";
import {
  errorFindAllInfiniteOptions,
  errorFindSeriesOptions,
  type ErrorGroupStatus,
  releaseFindVersionsOptions,
} from "@/libs/api";
import { usePageQuery, usePageSorting } from "@/libs/page-query";
import { getInfiniteRows, offsetPaging } from "@/libs/react-query";
import { PageFilterBar, PageTimeRangeSelect } from "@/widgets/page-filter-bar";
import { PageFilters } from "@/widgets/page-filters";

import { errorsQuery } from "../api";
import { ErrorListActionBar, ErrorTriageDialog } from "../components";
import { ERROR_GROUPS_PAGE_SIZE } from "../constants";
import { useErrorTriage } from "../hooks";
import { ErrorEvents, ErrorListTable } from "../widgets";

const statusEmptyTitles: Record<ErrorGroupStatus, MessageDescriptor> = {
  unresolved: msg`No unresolved errors match these filters`,
  regressed: msg`No regressed errors match these filters`,
  resolved: msg`No resolved errors match these filters`,
  archived: msg`No archived errors match these filters`,
  ignored: msg`No ignored errors match these filters`,
};

export const ErrorsPage = () => {
  const { t, i18n } = useLingui();
  const builder = usePageQuery(errorsQuery);
  const sorting = usePageSorting(errorsQuery);
  const status = builder.params.status?.length === 1 ? builder.params.status[0] : undefined;

  const errors = useInfiniteQuery({
    ...errorFindAllInfiniteOptions({
      query: { ...builder.params, limit: ERROR_GROUPS_PAGE_SIZE },
    }),
    ...offsetPaging,
  });

  const { data: series } = useQuery({
    ...errorFindSeriesOptions({ query: omit(builder.params, ["sort", "order"]) }),
    placeholderData: keepPreviousData,
  });

  const versions = useQuery({
    ...releaseFindVersionsOptions({ query: { projectIds: builder.params.projectIds } }),
    placeholderData: keepPreviousData,
  });

  const filters = {
    ...builder,
    sources: {
      ...builder.sources,
      release: {
        options: (versions.data ?? []).map((value) => ({ value, label: value })),
        loading: versions.isPending,
      },
    },
  };

  const { rows, loadMore } = getInfiniteRows(errors);

  const triage = useErrorTriage({
    rows,
    scopeKey: JSON.stringify([builder.organization.id, builder.snapshot]),
  });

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
        aside={<PageFilters builder={filters} />}
        header={
          <PageHeader actions={<PageTimeRangeSelect time={builder.time} />}>
            <Breadcrumb.Root>
              <Breadcrumb.Current>
                <Trans>Errors</Trans>
              </Breadcrumb.Current>
            </Breadcrumb.Root>
          </PageHeader>
        }
        toolbar={null}
      >
        <div className="flex flex-col gap-6">
          <ErrorEvents series={series} />
          <div className="flex flex-col gap-3">
            <PageFilterBar builder={filters} />
            <ErrorListTable
              emptyTitle={
                status ? i18n._(statusEmptyTitles[status]) : t`No errors match these filters`
              }
              pending={errors.isPending}
              rows={rows}
              sorting={sorting}
              triage={triage}
            />
            <div ref={ref} />
            <ErrorListActionBar triage={triage} />
          </div>
        </div>
      </PageLayout>

      <ErrorTriageDialog triage={triage} />
    </>
  );
};
