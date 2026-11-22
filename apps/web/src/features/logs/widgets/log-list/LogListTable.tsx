import { Trans, useLingui } from "@lingui/react/macro";
import { DataTable } from "@openperf/deft";

import type { LogEvent, ProjectSummary } from "@/libs/api";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { createLogColumns } from "./createLogColumns";
import { LogRowPanel } from "./LogRowPanel";

interface LogListTableProps {
  hideHeader?: boolean;
  pending: boolean;
  projects: readonly ProjectSummary[];
  rows: LogEvent[];
}

export const LogListTable = ({
  hideHeader = false,
  pending,
  projects,
  rows,
}: LogListTableProps) => {
  const { i18n } = useLingui();
  const dateTime = useDateTimeOptions();

  return (
    <DataTable
      columns={createLogColumns({
        dateTime,
        i18n,
        project: (projectId) => projects.find((item) => item.id === projectId),
      })}
      data={rows}
      empty={{
        title: <Trans>No logs match these filters</Trans>,
        description: <Trans>Widen the time range or clear some search conditions.</Trans>,
      }}
      hideHeader={hideHeader}
      loadingRows={16}
      pending={pending}
      renderDetail={(log) => <LogRowPanel log={log} />}
    />
  );
};
