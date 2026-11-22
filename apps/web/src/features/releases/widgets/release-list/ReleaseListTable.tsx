import { Trans, useLingui } from "@lingui/react/macro";
import { DataTable } from "@openperf/deft";

import type { ProjectSummary, Release } from "@/libs/api";

import type { ReleaseDeletion } from "../../hooks";
import { buildReleaseLink } from "../../libs";
import { createReleaseColumns } from "./createReleaseColumns";

interface ReleaseListTableProps {
  deletion: ReleaseDeletion;
  pending: boolean;
  projects: readonly ProjectSummary[];
  rows: Release[];
}

export const ReleaseListTable = ({ deletion, pending, projects, rows }: ReleaseListTableProps) => {
  const { t } = useLingui();

  return (
    <DataTable
      aria-label={t`Releases`}
      columns={createReleaseColumns({
        deletion,
        project: (projectId) => projects.find((item) => item.id === projectId),
      })}
      data={rows}
      empty={{
        title: <Trans>No releases match these filters</Trans>,
        description: (
          <Trans>
            Create releases from CI and set service.version on your telemetry to track their health.
          </Trans>
        ),
      }}
      link={(release) => ({ render: buildReleaseLink(release.id) })}
      loadingRows={12}
      pending={pending}
    />
  );
};
