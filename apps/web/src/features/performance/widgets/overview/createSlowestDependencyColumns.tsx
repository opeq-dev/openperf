import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";
import type { ReactNode } from "react";

import type { DependencyStats } from "@/libs/api";
import { formatDuration, formatNumber } from "@/libs/format";
import { cn } from "@/libs/tailwind";

import { ShareCell } from "../../components";

interface CreateSlowestDependencyColumnsParams<TRow extends object> {
  change?: DataTableColumnDef<TRow>;
  code: boolean;
  getName: (row: TRow) => string;
  i18n: I18n;
  label: ReactNode;
  maxShare: number;
}

export const createSlowestDependencyColumns = <TRow extends DependencyStats>({
  change,
  code,
  getName,
  i18n,
  label,
  maxShare,
}: CreateSlowestDependencyColumnsParams<TRow>): DataTableColumnDef<TRow>[] => [
  {
    id: "label",
    header: () => label,
    cell: ({ row }) => (
      <span className={cn("truncate", code && "font-mono text-code")}>{getName(row.original)}</span>
    ),
    meta: { kind: "title", truncate: true },
  },
  {
    id: "count",
    header: () => <Trans>Calls</Trans>,
    cell: ({ row }) => formatNumber(row.original.count, i18n),
    meta: { kind: "number", tone: "muted", width: 80 },
  },
  {
    id: "avg",
    header: () => <Trans>Avg</Trans>,
    cell: ({ row }) => formatDuration(row.original.avg, i18n),
    meta: { kind: "number", width: 88 },
  },
  ...(change ? [change] : []),
  {
    id: "timeSpent",
    header: () => <Trans>Total</Trans>,
    cell: ({ row }) => formatDuration(row.original.timeSpent, i18n),
    meta: { kind: "number", width: 88 },
  },
  {
    id: "share",
    header: () => <Trans>Share of time</Trans>,
    cell: ({ row }) => <ShareCell max={maxShare} value={row.original.timeSpentShare} />,
    meta: { priority: "low", width: 160 },
  },
];
