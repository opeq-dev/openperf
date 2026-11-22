import { Trans, useLingui } from "@lingui/react/macro";
import { DataTable } from "@openperf/deft";

import type { ProjectSummary, TraceSummary } from "@/libs/api";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { buildTraceLink } from "../../libs";
import { createTraceColumns } from "./createTraceColumns";

interface TraceListTableProps {
  pending: boolean;
  projects: readonly ProjectSummary[];
  rows: TraceSummary[];
}

export const TraceListTable = ({ pending, projects, rows }: TraceListTableProps) => {
  const { i18n } = useLingui();
  const dateTime = useDateTimeOptions();

  return (
    <DataTable
      columns={createTraceColumns({
        dateTime,
        i18n,
        project: (projectId) => projects.find((item) => item.id === projectId),
      })}
      data={rows}
      empty={{
        title: <Trans>No traces match these filters</Trans>,
        description: <Trans>Widen the time range or clear some search conditions.</Trans>,
      }}
      getRowId={(trace) => `${trace.projectId}:${trace.traceId}`}
      link={(trace) => ({ render: buildTraceLink({ traceId: trace.traceId }) })}
      loadingRows={12}
      pending={pending}
    />
  );
};
