import { Trans, useLingui } from "@lingui/react/macro";
import { useInfiniteQuery } from "@tanstack/react-query";

import { performanceTransactionsInfiniteOptions } from "@/libs/api";
import { usePageQuery, usePageSorting } from "@/libs/page-query";
import { getInfiniteRows, offsetPaging } from "@/libs/react-query";

import { transactionsQuery } from "../api";
import { type PerformanceSectionId, transactionLists } from "../constants";
import { buildTransactionLink, toTransactionListQuery } from "../libs";
import { createTransactionColumns, PerformanceListLayout, PerformanceTable } from "../widgets";

const sectionCopy = {
  backend: {
    title: <Trans>Endpoint</Trans>,
    emptyTitle: <Trans>No endpoints match these filters</Trans>,
  },
  frontend: {
    title: <Trans>Page</Trans>,
    emptyTitle: <Trans>No pages match these filters</Trans>,
  },
} satisfies Record<PerformanceSectionId, unknown>;

interface TransactionsPageProps {
  section: PerformanceSectionId;
}

export const TransactionsPage = ({ section }: TransactionsPageProps) => {
  const { i18n } = useLingui();
  const backend = section === "backend";
  const builder = usePageQuery(transactionsQuery);
  const sorting = usePageSorting(transactionsQuery);
  const transactions = useInfiniteQuery({
    ...performanceTransactionsInfiniteOptions({
      query: toTransactionListQuery(section, builder.params),
    }),
    ...offsetPaging,
  });
  const { rows, loadMore } = getInfiniteRows(transactions);

  return (
    <PerformanceListLayout
      builder={builder}
      list={transactionLists[backend ? "server" : "browser"]}
      onLoadMore={loadMore}
      section={section}
    >
      <PerformanceTable
        columns={createTransactionColumns({
          i18n,
          project: (projectId) => builder.projects.find((item) => item.id === projectId),
          showFailures: backend,
          title: sectionCopy[section].title,
        })}
        emptyTitle={sectionCopy[section].emptyTitle}
        getRowId={(row) => `${row.projectId}:${row.op}:${row.transaction}`}
        link={(row) =>
          buildTransactionLink({
            name: row.transaction,
            platform: row.platform,
            op: row.op,
            projectId: row.projectId,
          })
        }
        pending={transactions.isPending}
        rows={rows}
        sorting={sorting}
      />
    </PerformanceListLayout>
  );
};
