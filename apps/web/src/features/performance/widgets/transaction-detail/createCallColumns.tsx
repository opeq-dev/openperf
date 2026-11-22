import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { formatDuration } from "@/libs/format";

import { NameCell, NPlusOneBadge, PerTransaction, ShareCell } from "../../components";
import type { TransactionCallRow } from "./types";

interface CreateCallColumnsParams {
  i18n: I18n;
  maxShare: number;
}

export const createCallColumns = ({
  i18n,
  maxShare,
}: CreateCallColumnsParams): DataTableColumnDef<TransactionCallRow>[] => [
  {
    id: "name",
    header: () => <Trans>Query or call</Trans>,
    cell: ({ row }) => (
      <NameCell name={row.original.name} op={row.original.op}>
        <NPlusOneBadge perTransaction={row.original.perTransaction} />
      </NameCell>
    ),
    meta: { kind: "title" },
  },
  {
    id: "perTransaction",
    header: () => <Trans>Per request</Trans>,
    cell: ({ row }) => <PerTransaction value={row.original.perTransaction} />,
    meta: { kind: "number", priority: "low", tone: "muted", width: 88 },
  },
  {
    id: "p95",
    header: "p95",
    cell: ({ row }) => formatDuration(row.original.p95, i18n),
    meta: { area: "aside", kind: "number", tone: "default", width: 64 },
  },
  {
    id: "timeSpent",
    header: () => <Trans>Time spent</Trans>,
    cell: ({ row }) => <ShareCell max={maxShare} value={row.original.timeSpentShare} />,
    meta: { priority: "low", width: 88 },
  },
];
