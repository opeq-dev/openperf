import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { FailureRate } from "@/components/failure-rate";
import { TransactionName } from "@/components/transaction-name";
import type { ProjectSummary, TransactionTimeShare } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";
import { formatDuration } from "@/libs/format";

import { ShareCell } from "../../components";
import { formatMetricText } from "../../libs";

interface CreateTimeShareColumnsParams {
  i18n: I18n;
  maxShare: number;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createTimeShareColumns = ({
  i18n,
  maxShare,
  project,
}: CreateTimeShareColumnsParams): DataTableColumnDef<TransactionTimeShare>[] => [
  {
    id: "endpoint",
    header: () => <Trans>Endpoint</Trans>,
    cell: ({ row }) => <TransactionName name={row.original.transaction} op={row.original.op} />,
    meta: { kind: "title", truncate: true },
  },
  createProjectColumn(project),
  {
    id: "tpm",
    header: () => <Trans>Throughput</Trans>,
    cell: ({ row }) => formatMetricText({ i18n, unit: "rate", value: row.original.perMinute }),
    meta: { kind: "number", tone: "muted", width: 96 },
  },
  {
    id: "p95",
    header: () => "p95",
    cell: ({ row }) => formatDuration(row.original.p95, i18n),
    meta: { kind: "number", width: 80 },
  },
  {
    id: "failureRate",
    header: () => <Trans>Failed</Trans>,
    cell: ({ row }) => <FailureRate value={row.original.failureRate} />,
    meta: { kind: "number", width: 80 },
  },
  {
    id: "share",
    header: () => <Trans>Share of time</Trans>,
    cell: ({ row }) => <ShareCell max={maxShare} value={row.original.timeShare} />,
    meta: { priority: "low", width: 160 },
  },
];
