import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { FailureRate } from "@/components/failure-rate";
import type { DependencyStats } from "@/libs/api";
import { formatDuration } from "@/libs/format";

import { ShareCell } from "../../components";
import { formatMetricText } from "../../libs";

interface CreateDependencyListColumnsParams<TRow extends object> {
  detail: DataTableColumnDef<TRow>;
  i18n: I18n;
  maxShare: number;
  title: DataTableColumnDef<TRow>;
}

export const createDependencyListColumns = <TRow extends DependencyStats>({
  detail,
  i18n,
  maxShare,
  title,
}: CreateDependencyListColumnsParams<TRow>): DataTableColumnDef<TRow>[] => [
  title,
  {
    id: "count",
    accessorFn: (row) => row.perMinute,
    header: () => <Trans>Throughput</Trans>,
    cell: ({ row }) => formatMetricText({ i18n, unit: "rate", value: row.original.perMinute }),
    meta: { kind: "number", priority: "low", width: 88 },
  },
  detail,
  {
    id: "avg",
    accessorFn: (row) => row.avg,
    header: () => <Trans>Avg</Trans>,
    cell: ({ row }) => formatDuration(row.original.avg, i18n),
    meta: { kind: "number", width: 64 },
  },
  {
    id: "p95",
    accessorFn: (row) => row.p95,
    header: "p95",
    cell: ({ row }) => formatDuration(row.original.p95, i18n),
    meta: { area: "aside", kind: "number", tone: "default", width: 64 },
  },
  {
    id: "failureRate",
    accessorFn: (row) => row.failureRate,
    header: () => <Trans>Failed</Trans>,
    cell: ({ row }) => <FailureRate value={row.original.failureRate} />,
    meta: { kind: "number", priority: "low", width: 64 },
  },
  {
    id: "timeSpent",
    accessorFn: (row) => row.timeSpentShare,
    header: () => <Trans>Time spent</Trans>,
    cell: ({ row }) => <ShareCell max={maxShare} value={row.original.timeSpentShare} />,
    meta: { priority: "medium", width: 88 },
  },
];
