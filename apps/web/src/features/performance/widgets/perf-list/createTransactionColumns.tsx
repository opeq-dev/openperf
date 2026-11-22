import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { type DataTableColumnDef, Meter } from "@openperf/deft";
import type { ReactNode } from "react";

import { FailureRate, getFailureRateTone } from "@/components/failure-rate";
import type { ProjectSummary, TransactionListItem } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";
import { formatDuration } from "@/libs/format";

import { NameCell } from "../../components";
import { formatMetricText } from "../../libs";

const LATENCY_RANGE_DOMAIN: [number, number] = [5, 60_000];

interface CreateTransactionColumnsParams {
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
  showFailures: boolean;
  title: ReactNode;
}

export const createTransactionColumns = ({
  i18n,
  project,
  showFailures,
  title,
}: CreateTransactionColumnsParams): DataTableColumnDef<TransactionListItem>[] => [
  {
    id: "name",
    accessorFn: (row) => row.transaction,
    header: () => title,
    cell: ({ row }) => <NameCell name={row.original.transaction} op={row.original.op} />,
    meta: { kind: "title" },
  },
  createProjectColumn(project),
  {
    id: "count",
    accessorFn: (row) => row.perMinute,
    header: () => <Trans>Throughput</Trans>,
    cell: ({ row }) => formatMetricText({ i18n, unit: "rate", value: row.original.perMinute }),
    meta: { kind: "number", width: 88 },
  },
  {
    id: "range",
    header: () => <Trans>p50 – p99</Trans>,
    cell: ({ row }) => (
      <Meter.Range
        domain={LATENCY_RANGE_DOMAIN}
        failing={getFailureRateTone(row.original.failureRate) === "danger"}
        p50={row.original.p50}
        p95={row.original.p95}
        p99={row.original.p99}
        title={i18n._(
          msg`p50 ${formatDuration(row.original.p50, i18n)} · p95 ${formatDuration(row.original.p95, i18n)} · p99 ${formatDuration(row.original.p99, i18n)}`,
        )}
      />
    ),
    meta: { priority: "low", width: 168 },
  },
  {
    id: "p95",
    accessorFn: (row) => row.p95,
    header: "p95",
    cell: ({ row }) => formatDuration(row.original.p95, i18n),
    meta: { area: "aside", kind: "number", tone: "default", width: 72 },
  },
  {
    id: "failureRate",
    accessorFn: (row) => row.failureRate,
    header: () => showFailures && <Trans>Failed</Trans>,
    cell: ({ row }) => showFailures && <FailureRate value={row.original.failureRate} />,
    enableSorting: showFailures,
    meta: { kind: "number", width: 64 },
  },
];
