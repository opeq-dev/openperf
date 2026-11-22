import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { Timestamp } from "@/components/timestamp";
import type { ErrorGroup, ProjectSummary } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";
import { formatNumber } from "@/libs/format";
import { cn } from "@/libs/tailwind";
import { errorStatusLabels } from "@/libs/vocabulary";

import { errorStatusIcons } from "../../constants";

interface CreateErrorListColumnsParams {
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createErrorListColumns = ({
  i18n,
  project,
}: CreateErrorListColumnsParams): DataTableColumnDef<ErrorGroup>[] => [
  {
    id: "status",
    header: () => <Trans>Status</Trans>,
    cell: ({ row }) => {
      const StatusIcon = errorStatusIcons[row.original.status].icon;

      return (
        <span
          className={cn(
            "inline-flex items-center gap-1 whitespace-nowrap",
            errorStatusIcons[row.original.status].className,
          )}
        >
          <StatusIcon className="size-3.5" />
          {errorStatusLabels[row.original.status]}
        </span>
      );
    },
    meta: { width: 112 },
  },
  {
    id: "error",
    header: () => <Trans>Error</Trans>,
    cell: ({ row }) => (
      <>
        <span className="shrink-0">{row.original.type}</span>
        <span className="truncate font-normal text-muted">{row.original.message}</span>
      </>
    ),
    meta: { kind: "title" },
  },
  createProjectColumn(project),
  {
    id: "events",
    accessorFn: (row) => row.count,
    header: () => <Trans>Events</Trans>,
    cell: ({ row }) => formatNumber(row.original.count, i18n),
    meta: { kind: "number", width: 64 },
  },
  {
    id: "users",
    accessorFn: (row) => row.users,
    header: () => <Trans>Users</Trans>,
    cell: ({ row }) => formatNumber(row.original.users, i18n),
    meta: { kind: "number", priority: "low", width: 64 },
  },
  {
    id: "lastSeen",
    accessorFn: (row) => row.lastSeenAt,
    header: () => <Trans>Last seen</Trans>,
    cell: ({ row }) => <Timestamp date={row.original.lastSeenAt} display="relative" />,
    meta: { kind: "date", width: 96 },
  },
];
