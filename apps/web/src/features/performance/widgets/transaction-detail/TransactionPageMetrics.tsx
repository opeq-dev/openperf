import { useLingui } from "@lingui/react/macro";

import type { PerformanceMetric, TransactionDetail, VitalSeries } from "@/libs/api";
import type { PeriodLabels } from "@/libs/time-window";

import { DetailMetrics } from "../detail";
import { TransactionVitals } from "./TransactionVitals";

interface TransactionPageMetricsProps {
  failures: PerformanceMetric;
  labels: PeriodLabels;
  pageMetrics: NonNullable<TransactionDetail["pageMetrics"]>;
  series: VitalSeries;
}

export const TransactionPageMetrics = ({
  failures,
  labels,
  pageMetrics,
  series,
}: TransactionPageMetricsProps) => {
  const { t } = useLingui();

  return (
    <DetailMetrics
      items={[
        {
          key: "score",
          title: t`Web vitals score`,
          metric: pageMetrics.score,
          panel: <TransactionVitals series={series} />,
        },
        { key: "users", title: t`Users`, metric: pageMetrics.users },
        { key: "failures", title: t`Failure rate`, metric: failures },
      ]}
      labels={labels}
    />
  );
};
