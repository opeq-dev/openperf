import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import { type DataTableColumnDef, Dot } from "@openperf/deft";

import type { ProjectSummary, TraceSummary } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";
import { formatClockTime, formatDuration } from "@/libs/format";
import { spanStatusLabels } from "@/libs/vocabulary";
import type { useDateTimeOptions } from "@/providers/preferences-provider";

interface CreateTraceColumnsParams {
  dateTime: ReturnType<typeof useDateTimeOptions>;
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createTraceColumns = ({
  dateTime,
  i18n,
  project,
}: CreateTraceColumnsParams): DataTableColumnDef<TraceSummary>[] => [
  {
    id: "status",
    header: () => <Trans>Status</Trans>,
    cell: ({ row }) => (
      <Dot.Root tone={row.original.status === "error" ? "error" : "info"}>
        {spanStatusLabels[row.original.status]}
      </Dot.Root>
    ),
    meta: { width: 48 },
  },
  {
    id: "transaction",
    header: () => <Trans>Transaction</Trans>,
    cell: ({ row }) => (
      <>
        <span className="truncate">{row.original.transaction}</span>
        <span className="shrink-0 font-normal text-subtle">{row.original.rootOp}</span>
      </>
    ),
    meta: { kind: "title" },
  },
  createProjectColumn(project),
  {
    id: "duration",
    header: () => <Trans>Duration</Trans>,
    cell: ({ row }) => formatDuration(row.original.durationMs, i18n),
    meta: { area: "aside", kind: "number", width: 80 },
  },
  {
    id: "startTime",
    header: () => <Trans>Time</Trans>,
    cell: ({ row }) =>
      formatClockTime({
        ...dateTime,
        date: true,
        locale: i18n.locale,
        value: row.original.startTime,
      }),
    meta: { align: "end", tone: "icon", width: 140 },
  },
];
