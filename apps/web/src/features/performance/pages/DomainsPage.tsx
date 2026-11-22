import { Trans, useLingui } from "@lingui/react/macro";
import { useInfiniteQuery } from "@tanstack/react-query";

import { performanceDomainsInfiniteOptions } from "@/libs/api";
import { usePageQuery, usePageSorting } from "@/libs/page-query";
import { getInfiniteRows, offsetPaging } from "@/libs/react-query";

import { domainsQuery } from "../api";
import { LIST_PAGE_SIZE, performanceSections } from "../constants";
import { buildDomainLink, getMaxShare } from "../libs";
import { createDomainColumns, PerformanceListLayout, PerformanceTable } from "../widgets";

export const DomainsPage = () => {
  const { i18n } = useLingui();
  const builder = usePageQuery(domainsQuery);
  const sorting = usePageSorting(domainsQuery);
  const groups = useInfiniteQuery({
    ...performanceDomainsInfiniteOptions({ query: { ...builder.params, limit: LIST_PAGE_SIZE } }),
    ...offsetPaging,
  });
  const { rows, loadMore } = getInfiniteRows(groups);

  return (
    <PerformanceListLayout
      builder={builder}
      list={performanceSections.backend.lists.outbound}
      onLoadMore={loadMore}
      section="backend"
    >
      <PerformanceTable
        columns={createDomainColumns({
          i18n,
          maxShare: getMaxShare(rows.map((row) => row.timeSpentShare)),
        })}
        emptyTitle={<Trans>No domains match these filters</Trans>}
        getRowId={(row) => row.serverAddress}
        link={(row) => buildDomainLink(row.serverAddress)}
        pending={groups.isPending}
        rows={rows}
        sorting={sorting}
      />
    </PerformanceListLayout>
  );
};
