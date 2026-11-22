import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { ProjectAvatar } from "@/components/project-avatar";
import type { ProjectSummary } from "@/libs/api";

export const createProjectColumn = <TRow extends { projectId: string }>(
  project: (projectId: string) => ProjectSummary | undefined,
): DataTableColumnDef<TRow> => ({
  id: "project",
  header: () => <Trans>Project</Trans>,
  cell: ({ row }) => {
    const summary = project(row.original.projectId);

    return (
      <>
        {summary && <ProjectAvatar project={summary} />}
        <span className="truncate">{summary?.name}</span>
      </>
    );
  },
  meta: { priority: "low", tone: "icon", width: 140 },
});
