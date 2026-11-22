import { useLingui } from "@lingui/react/macro";
import { Chart } from "@openperf/deft";

import { PAGE_CHART_HEIGHT } from "@/components/page-layout";

import { ADOPTION_BUCKET_HOURS } from "../constants";
import { formatAdoptionBucket } from "../libs";

interface ReleaseAdoptionProps {
  values: readonly number[];
}

export const ReleaseAdoption = ({ values }: ReleaseAdoptionProps) => {
  const { t, i18n } = useLingui();

  return (
    <Chart.Root
      aria-label={t`Transactions per 4 hours, first 48 hours`}
      data={values.map((transactions, index) => ({
        time: index * ADOPTION_BUCKET_HOURS,
        transactions,
      }))}
      height={PAGE_CHART_HEIGHT}
      keys={["transactions"]}
    >
      <Chart.Columns series={[{ className: "fill-chart-bar", key: "transactions" }]} />
      <Chart.Tooltip
        formatTime={(hour) => formatAdoptionBucket({ hour, i18n })}
        series={[{ className: "bg-chart-bar", key: "transactions", label: t`Transactions` }]}
      />
    </Chart.Root>
  );
};
