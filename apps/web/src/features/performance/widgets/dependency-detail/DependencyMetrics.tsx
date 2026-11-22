import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import {
  IconActivity,
  IconAlertTriangle,
  IconArrowsExchange,
  IconChartPie,
  IconHourglass,
  IconRepeat,
} from "@tabler/icons-react";

import { FailureRate } from "@/components/failure-rate";
import type { DependencyStats } from "@/libs/api";
import { formatDecimal, formatDuration, formatPercent } from "@/libs/format";

import { formatMetricText } from "../../libs";

interface DependencyMetricsProps {
  stats: DependencyStats;
}

export const DependencyMetrics = ({ stats }: DependencyMetricsProps) => {
  const { t, i18n } = useLingui();
  return (
    <>
      <Property.Section heading={t`Traffic`}>
        <Property.Root icon={<IconActivity />}>
          {formatMetricText({ i18n, unit: "rate", value: stats.perMinute })}
        </Property.Root>
        <Property.Root icon={<IconArrowsExchange />}>
          {t`${plural(stats.count, { one: "# call", other: "# calls" })}`}
        </Property.Root>
        <Property.Root icon={<IconRepeat />}>
          {t`${formatDecimal({ value: stats.perTransaction, fractionDigits: 1, i18n })} per request`}
        </Property.Root>
        <Property.Root icon={<IconAlertTriangle />}>
          <Trans>
            <FailureRate value={stats.failureRate} /> failure rate
          </Trans>
        </Property.Root>
      </Property.Section>

      <Property.Section heading={t`Time`}>
        <Property.Root icon={<IconHourglass />}>
          {t`${formatDuration(stats.timeSpent, i18n)} time spent`}
        </Property.Root>
        <Property.Root icon={<IconChartPie />}>
          {t`${formatPercent(stats.timeSpentShare, i18n)} of server time`}
        </Property.Root>
      </Property.Section>
    </>
  );
};
