import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import { type DataTableColumnDef, Dot } from "@openperf/deft";

import type { DependencySample, ProjectSummary } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";
import { formatClockTime, formatDuration } from "@/libs/format";
import { spanStatusLabels } from "@/libs/vocabulary";
import type { useDateTimeOptions } from "@/providers/preferences-provider";

import { NameCell } from "../../components";

interface CreateSampleColumnsParams {
  dateTime: ReturnType<typeof useDateTimeOptions>;
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createSampleColumns = ({
  dateTime,
  i18n,
  project,
}: CreateSampleColumnsParams): DataTableColumnDef<DependencySample>[] => [
  {
    id: "status",
    header: () => <Trans>Status</Trans>,
    cell: ({ row }) => (
      <Dot.Root tone={row.original.failed ? "error" : "info"}>
        {spanStatusLabels[row.original.failed ? "error" : "ok"]}
      </Dot.Root>
    ),
    meta: { width: 48 },
  },
  {
    id: "transaction",
    header: () => <Trans>Transaction</Trans>,
    cell: ({ row }) => <NameCell name={row.original.transaction} op={row.original.transactionOp} />,
    meta: { kind: "title" },
  },
  createProjectColumn(project),
  {
    id: "duration",
    header: () => <Trans>Duration</Trans>,
    cell: ({ row }) => formatDuration(row.original.durationMs, i18n),
    meta: { area: "aside", kind: "number", width: 64 },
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
