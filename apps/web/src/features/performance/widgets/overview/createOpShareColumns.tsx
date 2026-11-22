import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { type DataTableColumnDef, partsRampClassNames } from "@openperf/deft";

import type { OpTimeShare } from "@/libs/api";
import { formatDuration } from "@/libs/format";
import { cn } from "@/libs/tailwind";

import { ShareCell } from "../../components";
import { formatMetricChange } from "../../libs";

interface CreateOpShareColumnsParams {
  changeHeader: string;
  i18n: I18n;
  maxShare: number;
}

export const createOpShareColumns = ({
  changeHeader,
  i18n,
  maxShare,
}: CreateOpShareColumnsParams): DataTableColumnDef<OpTimeShare>[] => [
  {
    id: "operation",
    header: () => <Trans>Operation</Trans>,
    cell: ({ row }) => (
      <span className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden={true}
          className={cn("size-2 shrink-0 rounded-xs", partsRampClassNames[row.index])}
        />
        <span className="truncate">{row.original.op ?? i18n._(msg`Other`)}</span>
      </span>
    ),
    meta: { kind: "title", truncate: true },
  },
  {
    id: "timeSpent",
    header: () => <Trans>Time</Trans>,
    cell: ({ row }) => formatDuration(row.original.timeSpent, i18n),
    meta: { kind: "number", width: 96 },
  },
  {
    id: "shareChange",
    header: () => changeHeader,
    cell: ({ row }) =>
      formatMetricChange({
        i18n,
        unit: "percent",
        value: row.original.share,
        previous: row.original.previousShare,
      }),
    meta: { kind: "number", tone: "muted", width: 112 },
  },
  {
    id: "share",
    header: () => <Trans>Share of time</Trans>,
    cell: ({ row }) => <ShareCell max={maxShare} value={row.original.share} />,
    meta: { priority: "low", width: 160 },
  },
];
