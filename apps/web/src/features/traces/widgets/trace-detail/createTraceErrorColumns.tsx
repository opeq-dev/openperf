import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { Timestamp } from "@/components/timestamp";
import type { ProjectSummary, TraceError } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";

interface CreateTraceErrorColumnsParams {
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createTraceErrorColumns = ({
  project,
}: CreateTraceErrorColumnsParams): DataTableColumnDef<TraceError>[] => [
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
    id: "timestamp",
    header: () => <Trans>Time</Trans>,
    cell: ({ row }) => <Timestamp date={row.original.timestamp} display="relative" />,
    meta: { kind: "date", width: 96 },
  },
];
