import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import type { QueryGroup } from "@/libs/api";

import { NameCell, NPlusOneBadge, PerTransaction } from "../../components";
import { createDependencyListColumns } from "./createDependencyListColumns";

interface CreateQueryColumnsParams {
  i18n: I18n;
  maxShare: number;
}

export const createQueryColumns = (
  params: CreateQueryColumnsParams,
): DataTableColumnDef<QueryGroup>[] => {
  return createDependencyListColumns<QueryGroup>({
    ...params,
    title: {
      id: "query",
      header: () => <Trans>Query</Trans>,
      cell: ({ row }) => (
        <NameCell name={row.original.description} op={row.original.dbSystem}>
          <NPlusOneBadge perTransaction={row.original.perTransaction} />
        </NameCell>
      ),
      meta: { kind: "title" },
    },
    detail: {
      id: "perTransaction",
      header: () => <Trans>Per call</Trans>,
      cell: ({ row }) => <PerTransaction value={row.original.perTransaction} />,
      meta: { kind: "number", priority: "low", tone: "muted", width: 56 },
    },
  });
};
