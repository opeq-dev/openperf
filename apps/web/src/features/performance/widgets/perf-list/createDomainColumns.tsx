import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import { Avatar, type DataTableColumnDef } from "@openperf/deft";
import { IconWorld } from "@tabler/icons-react";

import { FailureRate } from "@/components/failure-rate";
import type { DomainGroup } from "@/libs/api";

import { createDependencyListColumns } from "./createDependencyListColumns";

interface CreateDomainColumnsParams {
  i18n: I18n;
  maxShare: number;
}

export const createDomainColumns = (
  params: CreateDomainColumnsParams,
): DataTableColumnDef<DomainGroup>[] => {
  return createDependencyListColumns<DomainGroup>({
    ...params,
    title: {
      id: "domain",
      header: () => <Trans>Domain</Trans>,
      cell: ({ row }) => (
        <>
          <Avatar.Root aria-hidden={true} shape="square" size="sm">
            <IconWorld />
          </Avatar.Root>
          <span className="truncate" title={row.original.serverAddress}>
            {row.original.serverAddress}
          </span>
        </>
      ),
      meta: { kind: "title" },
    },
    detail: {
      id: "status5xxRate",
      header: () => <Trans>5xx</Trans>,
      cell: ({ row }) => <FailureRate value={row.original.status5xxRate} />,
      meta: { kind: "number", priority: "low", width: 64 },
    },
  });
};
