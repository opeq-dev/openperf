import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import { type DataTableColumnDef, Tag } from "@openperf/deft";

import { EmptyValue } from "@/components/empty-value";
import { Timestamp } from "@/components/timestamp";
import type { Deploy, ProjectSummary } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";
import { formatDuration } from "@/libs/format";

interface CreateDeployColumnsParams {
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createDeployColumns = ({
  i18n,
  project,
}: CreateDeployColumnsParams): DataTableColumnDef<Deploy>[] => [
  {
    id: "name",
    header: () => <Trans>Deploy</Trans>,
    cell: ({ row }) =>
      row.original.name ?? <span className="text-subtle">{row.original.version}</span>,
    meta: { kind: "title", truncate: true, weight: "regular" },
  },
  createProjectColumn(project),
  {
    id: "environment",
    header: () => <Trans>Environment</Trans>,
    cell: ({ row }) => <Tag.Root>{row.original.environment}</Tag.Root>,
    meta: { width: 112 },
  },
  {
    id: "duration",
    header: () => <Trans>Duration</Trans>,
    cell: ({ row }) =>
      row.original.startedAt ? (
        formatDuration(
          Date.parse(row.original.finishedAt) - Date.parse(row.original.startedAt),
          i18n,
        )
      ) : (
        <EmptyValue />
      ),
    meta: { kind: "number", priority: "low", width: 72 },
  },
  {
    id: "finishedAt",
    header: () => <Trans>Finished</Trans>,
    cell: ({ row }) => <Timestamp date={row.original.finishedAt} display="relative" />,
    meta: { kind: "date", width: 88 },
  },
];
