import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { FailureRate } from "@/components/failure-rate";
import type { DomainEndpoint } from "@/libs/api";
import { formatDuration, formatNumber } from "@/libs/format";

import { ShareCell } from "../../components";

interface CreateEndpointColumnsParams {
  i18n: I18n;
  maxShare: number;
}

export const createEndpointColumns = ({
  i18n,
  maxShare,
}: CreateEndpointColumnsParams): DataTableColumnDef<DomainEndpoint>[] => [
  {
    id: "description",
    header: () => <Trans>Endpoint</Trans>,
    cell: ({ row }) => (
      <span className="truncate" title={row.original.description}>
        {row.original.description}
      </span>
    ),
    meta: { kind: "title" },
  },
  {
    id: "count",
    header: () => <Trans>Calls</Trans>,
    cell: ({ row }) => formatNumber(row.original.count, i18n),
    meta: { kind: "number", priority: "low", width: 72 },
  },
  {
    id: "p95",
    header: "p95",
    cell: ({ row }) => formatDuration(row.original.p95, i18n),
    meta: { area: "aside", kind: "number", tone: "default", width: 64 },
  },
  {
    id: "failureRate",
    header: () => <Trans>Failed</Trans>,
    cell: ({ row }) => <FailureRate value={row.original.failureRate} />,
    meta: { kind: "number", width: 64 },
  },
  {
    id: "timeSpent",
    header: () => <Trans>Time spent</Trans>,
    cell: ({ row }) => <ShareCell max={maxShare} value={row.original.timeSpentShare} />,
    meta: { priority: "low", width: 88 },
  },
];
