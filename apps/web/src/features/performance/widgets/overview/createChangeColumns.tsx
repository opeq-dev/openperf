import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import { type DataTableColumnDef, Stat } from "@openperf/deft";

import { TransactionName } from "@/components/transaction-name";
import type { ChangedTransaction, ProjectSummary } from "@/libs/api";
import { createProjectColumn } from "@/libs/columns";

import { HealthLabel } from "../../components";
import { changeKinds, healthTones } from "../../constants";
import { formatMetricText } from "../../libs";

interface CreateChangeColumnsParams {
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createChangeColumns = ({
  i18n,
  project,
}: CreateChangeColumnsParams): DataTableColumnDef<ChangedTransaction>[] => [
  {
    id: "endpoint",
    header: () => <Trans>Endpoint</Trans>,
    cell: ({ row }) => <TransactionName name={row.original.transaction} op={row.original.op} />,
    meta: { kind: "title", truncate: true },
  },
  createProjectColumn(project),
  {
    id: "change",
    header: () => <Trans>Change</Trans>,
    cell: ({ row }) => (
      <HealthLabel health={changeKinds[row.original.change.kind].health}>
        {i18n._(changeKinds[row.original.change.kind].label)}
      </HealthLabel>
    ),
    meta: { width: 112 },
  },
  {
    id: "beforeNow",
    header: () => <Trans>Before → now</Trans>,
    cell: ({ row }) => (
      <span className="flex items-baseline gap-1.5 tabular-nums">
        <span className="text-subtle">
          {formatMetricText({
            i18n,
            unit: row.original.change.unit,
            value: row.original.change.before,
          })}
        </span>
        <span aria-hidden={true} className="text-subtle">
          →
        </span>
        <Stat.Delta tone={healthTones[changeKinds[row.original.change.kind].health].status}>
          {formatMetricText({
            i18n,
            unit: row.original.change.unit,
            value: row.original.change.after,
          })}
        </Stat.Delta>
      </span>
    ),
    meta: { width: 200 },
  },
  {
    id: "tpm",
    header: () => <Trans>Throughput</Trans>,
    cell: ({ row }) => formatMetricText({ i18n, unit: "rate", value: row.original.perMinute }),
    meta: { kind: "number", tone: "muted", width: 96 },
  },
];
