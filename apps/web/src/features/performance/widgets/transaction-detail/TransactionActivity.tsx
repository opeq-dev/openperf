import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import {
  IconActivity,
  IconAlertTriangle,
  IconArrowsExchange,
  IconClock,
  IconGauge,
  IconUsers,
} from "@tabler/icons-react";

import { FailureRate } from "@/components/failure-rate";
import { Timestamp } from "@/components/timestamp";
import type { TransactionDetail } from "@/libs/api";
import { formatDuration } from "@/libs/format";

import { formatMetricText } from "../../libs";

const PERCENTILES = ["p50", "p95", "p99"] as const;

interface TransactionActivityProps {
  detail: Pick<TransactionDetail, "summary">;
}

export const TransactionActivity = ({ detail }: TransactionActivityProps) => {
  const { t, i18n } = useLingui();
  const lastSeen = <Timestamp date={detail.summary.lastSeenAt} display="relative" />;

  return (
    <Property.Section heading={t`Activity`}>
      <Property.Root icon={<IconActivity />}>
        {formatMetricText({ i18n, unit: "rate", value: detail.summary.perMinute })}
      </Property.Root>
      <Property.Root icon={<IconArrowsExchange />}>
        {t`${plural(detail.summary.count, { one: "# request", other: "# requests" })}`}
      </Property.Root>
      {PERCENTILES.map((percentile) => (
        <Property.Root icon={<IconGauge />} key={percentile}>
          {percentile} {formatDuration(detail.summary[percentile], i18n)}
        </Property.Root>
      ))}
      <Property.Root icon={<IconAlertTriangle />}>
        <Trans>
          <FailureRate value={detail.summary.failureRate} /> failure rate
        </Trans>
      </Property.Root>
      <Property.Root icon={<IconUsers />}>
        {t`${plural(detail.summary.users, { one: "# user", other: "# users" })}`}
      </Property.Root>
      <Property.Root icon={<IconClock />}>
        <Trans>Last seen {lastSeen}</Trans>
      </Property.Root>
    </Property.Section>
  );
};
