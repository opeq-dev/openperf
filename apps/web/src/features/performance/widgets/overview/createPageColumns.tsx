import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import { type DataTableColumnDef, Dot } from "@openperf/deft";
import { getLighthouseBand } from "@openperf/shared";

import { Timestamp } from "@/components/timestamp";
import { TransactionName } from "@/components/transaction-name";
import type { BrowserPage } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { vitalLabels } from "@/libs/vocabulary";

import { bandTones, PAGE_LOAD_OP } from "../../constants";
import { PAGE_VITALS } from "./constants";
import { VitalCell } from "./VitalCell";

export const createPageColumns = <TRow extends BrowserPage>(
  i18n: I18n,
): DataTableColumnDef<TRow>[] => [
  {
    id: "page",
    header: () => <Trans>Page</Trans>,
    cell: ({ row }) => <TransactionName name={row.original.transaction} op={PAGE_LOAD_OP} />,
    meta: { kind: "title", truncate: true },
  },
  {
    id: "pageViews",
    header: () => <Trans>Views</Trans>,
    cell: ({ row }) => formatNumber(row.original.pageViews, i18n),
    meta: { kind: "number", tone: "muted", width: 80 },
  },
  ...PAGE_VITALS.map((name): DataTableColumnDef<TRow> => ({
    id: name,
    header: () => vitalLabels[name],
    cell: ({ row }) => <VitalCell name={name} value={row.original.vitals[name]?.p75} />,
    meta: { kind: "number", width: 72 },
  })),
  {
    id: "score",
    header: () => <Trans>Score</Trans>,
    cell: ({ row }) =>
      row.original.score !== null && (
        <Dot.Root tone={bandTones[getLighthouseBand(row.original.score)].dot}>
          {row.original.score}
        </Dot.Root>
      ),
    meta: { align: "end", width: 72 },
  },
  {
    id: "lastSeenAt",
    header: () => <Trans>Last seen</Trans>,
    cell: ({ row }) => <Timestamp date={row.original.lastSeenAt} display="relative" />,
    meta: { kind: "date", width: 104 },
  },
];
