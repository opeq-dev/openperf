import { useLingui } from "@lingui/react/macro";
import { getRouteApi } from "@tanstack/react-router";

import { useRetainOnNotFound } from "@/hooks";
import { performanceTransactionOptions } from "@/libs/api";
import { periodLabels } from "@/libs/time-window";

import { transactionLists, type TransactionPlatform } from "../constants";
import { useDetailTime } from "../hooks";
import { toTransactionCallsQuery, toTransactionQuery } from "../libs";
import {
  DetailLayout,
  DetailMetrics,
  TransactionActions,
  TransactionCalls,
  TransactionPageMetrics,
  TransactionSidebar,
  TransactionTimeBreakdown,
  TransactionTraces,
} from "../widgets";

const routes = {
  server: getRouteApi("/$organizationSlug/_app/performance/backend/transaction"),
  browser: getRouteApi("/$organizationSlug/_app/performance/frontend/transaction"),
};

interface TransactionPageProps {
  platform: TransactionPlatform;
}

export const TransactionPage = ({ platform }: TransactionPageProps) => {
  const { t } = useLingui();
  const search = routes[platform].useSearch();
  const time = useDetailTime(search);
  const { data: detail, missing } = useRetainOnNotFound({
    entity: [search.projectIds, search.environment, platform, search.name, search.op],
    options: performanceTransactionOptions({
      query: toTransactionQuery({ ...search, platform, from: time.from, to: time.to }),
    }),
  });

  if (!detail) {
    return null;
  }

  return (
    <DetailLayout
      actions={<TransactionActions />}
      aside={<TransactionSidebar detail={detail} />}
      key={detail.transaction}
      list={transactionLists[platform]}
      missing={missing}
      time={time}
      title={detail.transaction}
    >
      {detail.pageMetrics && detail.vitalSeries ? (
        <TransactionPageMetrics
          failures={detail.metrics.failures}
          labels={periodLabels[time.custom ? "custom" : time.range]}
          pageMetrics={detail.pageMetrics}
          series={detail.vitalSeries}
        />
      ) : (
        <DetailMetrics
          items={[
            { key: "latency", title: t`Latency p95`, metric: detail.metrics.latency },
            { key: "throughput", title: t`Throughput`, metric: detail.metrics.throughput },
            { key: "failures", title: t`Failure rate`, metric: detail.metrics.failures },
          ]}
          labels={periodLabels[time.custom ? "custom" : time.range]}
        />
      )}
      <TransactionTimeBreakdown detail={detail} />
      {detail.platform === "server" && (
        <TransactionCalls
          query={toTransactionCallsQuery({
            detail,
            scope: { ...search, from: time.from, to: time.to },
          })}
        />
      )}
      <TransactionTraces detail={detail} />
    </DetailLayout>
  );
};
