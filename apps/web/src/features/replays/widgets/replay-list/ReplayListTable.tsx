import { Trans, useLingui } from "@lingui/react/macro";
import { DataTable } from "@openperf/deft";

import type { ProjectSummary, ReplaySummary } from "@/libs/api";

import { buildReplayLink } from "../../libs";
import { createReplayColumns } from "./createReplayColumns";

interface ReplayListTableProps {
  pending: boolean;
  projects: readonly ProjectSummary[];
  rows: ReplaySummary[];
}

export const ReplayListTable = ({ pending, projects, rows }: ReplayListTableProps) => {
  const { i18n } = useLingui();

  return (
    <DataTable
      columns={createReplayColumns({
        i18n,
        project: (projectId) => projects.find((item) => item.id === projectId),
      })}
      data={rows}
      empty={{
        title: <Trans>No replays match these filters</Trans>,
        description: (
          <Trans>Widen the time range, or set a replay sample rate in the browser SDK.</Trans>
        ),
      }}
      getRowId={(replay) => `${replay.projectId}:${replay.sessionId}`}
      link={(replay) => ({ render: buildReplayLink({ sessionId: replay.sessionId }) })}
      loadingRows={12}
      pending={pending}
    />
  );
};
