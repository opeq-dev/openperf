import { Trans, useLingui } from "@lingui/react/macro";
import { useInfiniteQuery } from "@tanstack/react-query";

import { performanceQueriesInfiniteOptions } from "@/libs/api";
import { usePageQuery, usePageSorting } from "@/libs/page-query";
import { getInfiniteRows, offsetPaging } from "@/libs/react-query";

import { queriesQuery } from "../api";
import { LIST_PAGE_SIZE, performanceSections } from "../constants";
import { buildQueryLink, getMaxShare } from "../libs";
import { createQueryColumns, PerformanceListLayout, PerformanceTable } from "../widgets";

export const QueriesPage = () => {
  const { i18n } = useLingui();
  const builder = usePageQuery(queriesQuery);
  const sorting = usePageSorting(queriesQuery);
  const groups = useInfiniteQuery({
    ...performanceQueriesInfiniteOptions({ query: { ...builder.params, limit: LIST_PAGE_SIZE } }),
    ...offsetPaging,
  });
  const { rows, loadMore } = getInfiniteRows(groups);

  return (
    <PerformanceListLayout
      builder={builder}
      list={performanceSections.backend.lists.queries}
      onLoadMore={loadMore}
      section="backend"
    >
      <PerformanceTable
        columns={createQueryColumns({
          i18n,
          maxShare: getMaxShare(rows.map((row) => row.timeSpentShare)),
        })}
        emptyTitle={<Trans>No queries match these filters</Trans>}
        getRowId={(row) => `${row.dbSystem}:${row.description}`}
        link={buildQueryLink}
        pending={groups.isPending}
        rows={rows}
        sorting={sorting}
      />
    </PerformanceListLayout>
  );
};
