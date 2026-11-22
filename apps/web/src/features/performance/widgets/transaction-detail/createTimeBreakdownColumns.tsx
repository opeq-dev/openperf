import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import type { TransactionDetail } from "@/libs/api";
import { formatDuration } from "@/libs/format";

import { ShareCell } from "../../components";

interface CreateTimeBreakdownColumnsParams {
  count: number;
  i18n: I18n;
  total: number;
}

export const createTimeBreakdownColumns = ({
  count,
  i18n,
  total,
}: CreateTimeBreakdownColumnsParams): DataTableColumnDef<
  TransactionDetail["breakdown"][number]
>[] => [
  {
    id: "op",
    header: () => <Trans>Operation</Trans>,
    cell: ({ row }) => row.original.op,
    meta: { compactWidth: 120, kind: "title", truncate: true, width: 140 },
  },
  {
    id: "share",
    header: () => <Trans>Share</Trans>,
    cell: ({ row }) => <ShareCell max={1} value={total > 0 ? row.original.timeSpent / total : 0} />,
    meta: { priority: "medium" },
  },
  {
    id: "perRequest",
    header: () => <Trans>Per request</Trans>,
    cell: ({ row }) =>
      i18n._(msg`avg ${formatDuration(count > 0 ? row.original.timeSpent / count : 0, i18n)}`),
    meta: { kind: "number", priority: "low", tone: "muted", width: 96 },
  },
  {
    id: "p95",
    header: "p95",
    cell: ({ row }) => i18n._(msg`p95 ${formatDuration(row.original.p95, i18n)}`),
    meta: { area: "aside", kind: "number", tone: "muted", width: 88 },
  },
];
