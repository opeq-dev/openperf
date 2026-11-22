import { useLingui } from "@lingui/react/macro";
import { Chart, Metric } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";
import { sum } from "radashi";

import { type ReleaseDetail, releaseSeriesOptions } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import type { PageQueryBuilder } from "@/libs/page-query";

import { ReleaseAdoption } from "../../components";
import { ReleaseSeriesChart } from "./ReleaseSeriesChart";

interface ReleaseChartsProps {
  release: Pick<ReleaseDetail, "adoption" | "id">;
  time: PageQueryBuilder["time"];
}

export const ReleaseCharts = ({ release, time }: ReleaseChartsProps) => {
  const { t, i18n } = useLingui();
  const { data: series } = useQuery(
    releaseSeriesOptions({ path: { id: release.id }, query: { from: time.from, to: time.to } }),
  );
  const errors =
    series &&
    formatNumber(
      sum(series.buckets, (bucket) => bucket.errors),
      i18n,
    );
  const failed =
    series &&
    formatNumber(
      sum(series.buckets, (bucket) => bucket.failed),
      i18n,
    );

  return (
    <section className="grid gap-3">
      <Metric.Card
        actions={
          <Chart.Legend
            items={[
              { className: "bg-chart-danger", key: "errors", label: t`Errors`, value: errors },
              {
                className: "bg-chart-bar",
                key: "failed",
                label: t`Failed transactions`,
                value: failed,
              },
            ]}
          />
        }
        aria-label={t`Errors and failed transactions`}
        label={t`Errors and failed transactions`}
      >
        <ReleaseSeriesChart series={series} />
      </Metric.Card>
      {release.adoption.length > 0 && (
        <Metric.Card aria-label={t`Adoption, first 48 hours`} label={t`Adoption, first 48 hours`}>
          <div className="mt-4">
            <ReleaseAdoption values={release.adoption} />
          </div>
        </Metric.Card>
      )}
    </section>
  );
};
