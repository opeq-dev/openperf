import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Callout, Property } from "@openperf/deft";
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconArrowsExchange,
  IconBug,
  IconGauge,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";

import { FailureRate } from "@/components/failure-rate";
import { type ReleaseDetail, releaseFindHealthOptions } from "@/libs/api";
import { formatDuration, formatNumber, formatPercent } from "@/libs/format";

import { formatErrorsPerK, getRate } from "../../libs";
import { ReleaseHealthMetric } from "./ReleaseHealthMetric";
import type { ReleaseMetric } from "./types";

interface ReleaseHealthProps {
  release: Pick<ReleaseDetail, "current" | "id">;
}

export const ReleaseHealth = ({ release }: ReleaseHealthProps) => {
  const { t, i18n } = useLingui();
  const health = useQuery(releaseFindHealthOptions({ path: { id: release.id } }));
  const metrics: ReleaseMetric[] = [
    {
      id: "failureRate",
      icon: <IconAlertTriangle />,
      pick: (stats) => getRate(stats, "failureRate"),
      format: (ratio) => formatPercent(ratio, i18n),
      lowerIsBetter: true,
      renderValue: (ratio) => <FailureRate value={ratio} />,
      render: (value) => <Trans>{value} failure rate</Trans>,
    },
    {
      id: "errorsPerK",
      icon: <IconBug />,
      pick: (stats) => getRate(stats, "errorsPerK"),
      format: (value) => formatErrorsPerK(value, i18n),
      lowerIsBetter: true,
      render: (value) => <Trans>{value} errors / 1k</Trans>,
    },
    {
      id: "transactions",
      icon: <IconArrowsExchange />,
      pick: (stats) => stats.transactions,
      format: (value) => formatNumber(value, i18n),
      lowerIsBetter: false,
      render: (value) => <Trans>{value} transactions</Trans>,
    },
    {
      id: "p95",
      icon: <IconGauge />,
      pick: (stats) => stats.p95Ms,
      format: (milliseconds) => formatDuration(milliseconds, i18n),
      lowerIsBetter: true,
      render: (value) => <Trans>p95 {value}</Trans>,
    },
  ];

  return (
    <Property.Section heading={t`Health`}>
      {health.isError && (
        <Callout.Root tone="danger">
          <Trans>Could not load release health.</Trans>
        </Callout.Root>
      )}
      {!health.isError &&
        metrics.map((metric) => (
          <ReleaseHealthMetric key={metric.id} metric={metric} total={health.data?.total} />
        ))}
      <Property.Root icon={<IconAlertCircle />}>
        {t`${plural(release.current.newIssues, { one: "# new error", other: "# new errors" })}`}
      </Property.Root>
    </Property.Section>
  );
};
