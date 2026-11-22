import { Trans, useLingui } from "@lingui/react/macro";
import { DataTable, type DataTableSorting } from "@openperf/deft";
import type { ReactNode } from "react";

import type { ErrorGroup } from "@/libs/api";
import { useOrganization } from "@/providers/organization-provider";

import type { ErrorTriage } from "../../hooks";
import { buildErrorLink } from "../../libs";
import { createErrorListColumns } from "./createErrorListColumns";

interface ErrorListTableProps {
  emptyTitle: ReactNode;
  pending: boolean;
  rows: ErrorGroup[];
  sorting: DataTableSorting;
  triage: ErrorTriage;
}

export const ErrorListTable = ({
  emptyTitle,
  pending,
  rows,
  sorting,
  triage,
}: ErrorListTableProps) => {
  const { i18n } = useLingui();
  const { projects } = useOrganization();

  return (
    <DataTable
      columns={createErrorListColumns({
        i18n,
        project: (projectId) => projects.find((item) => item.id === projectId),
      })}
      data={rows}
      empty={{
        title: emptyTitle,
        description: (
          <Trans>Widen the time range, pick another status, or clear some search conditions.</Trans>
        ),
      }}
      link={(error) => ({ render: buildErrorLink(error.id) })}
      loadingRows={12}
      pending={pending}
      selection={triage.selection}
      sorting={sorting}
    />
  );
};
