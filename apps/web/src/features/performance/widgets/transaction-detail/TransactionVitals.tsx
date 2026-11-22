import { useLingui } from "@lingui/react/macro";
import { Chart, Metric } from "@openperf/deft";
import { vitalDisplayOrder } from "@openperf/shared";

import type { VitalSeries } from "@/libs/api";
import { vitalLabels } from "@/libs/vocabulary";

import { vitalChartTones } from "../../constants";
import { VitalScoreChart } from "./VitalScoreChart";

interface TransactionVitalsProps {
  series: VitalSeries;
}

export const TransactionVitals = ({ series }: TransactionVitalsProps) => {
  const { t } = useLingui();

  return (
    <Metric.Card
      actions={
        <Chart.Legend
          items={vitalDisplayOrder.map((name) => ({
            key: name,
            label: vitalLabels[name],
            className: vitalChartTones[name].swatch,
          }))}
        />
      }
      aria-label={t`Breakdown`}
      label={t`Breakdown`}
      size="lg"
    >
      <VitalScoreChart series={series} />
    </Metric.Card>
  );
};
