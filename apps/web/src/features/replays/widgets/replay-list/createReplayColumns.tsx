import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import { Badge, type DataTableColumnDef, Meter } from "@openperf/deft";

import { EmptyValue } from "@/components/empty-value";
import { Timestamp } from "@/components/timestamp";
import type { ProjectSummary, ReplaySummary } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";
import { formatDuration, formatNumber } from "@/libs/format";

import { ReplayUser } from "../../components";
import { getPagePath } from "../../libs";

interface CreateReplayColumnsParams {
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createReplayColumns = ({
  i18n,
  project,
}: CreateReplayColumnsParams): DataTableColumnDef<ReplaySummary>[] => [
  {
    id: "user",
    header: () => <Trans>User</Trans>,
    cell: ({ row }) => <ReplayUser user={row.original.user} />,
    meta: { kind: "title" },
  },
  {
    id: "page",
    header: () => <Trans>Page</Trans>,
    cell: ({ row }) => getPagePath(row.original.url),
    meta: { tone: "secondary", truncate: true, width: "minmax(0,1.5fr)" },
  },
  createProjectColumn(project),
  {
    id: "activity",
    header: () => <Trans>Activity</Trans>,
    cell: ({ row }) => (
      <Meter.Ring
        value={row.original.durationMs > 0 ? row.original.activeMs / row.original.durationMs : 0}
      />
    ),
    meta: { priority: "low", width: 72 },
  },
  {
    id: "duration",
    header: () => <Trans>Duration</Trans>,
    cell: ({ row }) => formatDuration(row.original.durationMs, i18n),
    meta: { area: "aside", kind: "number", width: 80 },
  },
  {
    id: "errors",
    header: () => <Trans>Errors</Trans>,
    cell: ({ row }) => {
      return row.original.errorCount > 0 ? (
        <Badge.Root tone="danger">{formatNumber(row.original.errorCount, i18n)}</Badge.Root>
      ) : (
        <EmptyValue />
      );
    },
    meta: { align: "end", width: 56 },
  },
  {
    id: "startedAt",
    accessorFn: (row) => row.startedAt,
    header: () => <Trans>Started</Trans>,
    cell: ({ row }) => <Timestamp date={row.original.startedAt} display="relative" />,
    meta: { kind: "date", width: 96 },
  },
];
