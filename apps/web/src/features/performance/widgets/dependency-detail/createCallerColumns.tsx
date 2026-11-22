import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import type { DependencyCaller } from "@/libs/api";
import { formatDecimal, formatDuration, formatNumber } from "@/libs/format";

import { NameCell } from "../../components";

export const createCallerColumns = (i18n: I18n): DataTableColumnDef<DependencyCaller>[] => [
  {
    id: "transaction",
    header: () => <Trans>Endpoint</Trans>,
    cell: ({ row }) => <NameCell name={row.original.transaction} op={row.original.op} />,
    meta: { kind: "title" },
  },
  {
    id: "calls",
    header: () => <Trans>Calls</Trans>,
    cell: ({ row }) => formatNumber(row.original.calls, i18n),
    meta: { kind: "number", priority: "low", width: 72 },
  },
  {
    id: "perTransaction",
    header: () => <Trans>Per request</Trans>,
    cell: ({ row }) =>
      formatDecimal({ value: row.original.perTransaction, fractionDigits: 1, i18n }),
    meta: { kind: "number", priority: "low", tone: "muted", width: 88 },
  },
  {
    id: "timeSpent",
    header: () => <Trans>Time spent</Trans>,
    cell: ({ row }) => formatDuration(row.original.timeSpent, i18n),
    meta: { area: "aside", kind: "number", tone: "default", width: 88 },
  },
];
