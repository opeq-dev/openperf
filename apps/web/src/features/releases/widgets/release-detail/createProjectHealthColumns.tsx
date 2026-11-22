import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { EmptyValue } from "@/components/empty-value";
import { FailureRate } from "@/components/failure-rate";
import type { ProjectSummary, ReleaseProjectHealth } from "@/libs/api";
import { formatDuration, formatNumber } from "@/libs/format";

import { ReleaseProjectVersion, ReleaseStatus } from "../../components";
import { formatErrorsPerK, getRate } from "../../libs";

interface CreateProjectHealthColumnsParams {
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createProjectHealthColumns = ({
  i18n,
  project,
}: CreateProjectHealthColumnsParams): DataTableColumnDef<ReleaseProjectHealth>[] => [
  {
    id: "project",
    header: () => <Trans>Project</Trans>,
    cell: ({ row }) => (
      <ReleaseProjectVersion
        previousVersion={row.original.previousVersion}
        project={
          project(row.original.projectId) ?? {
            id: row.original.projectId,
            name: row.original.projectId,
          }
        }
        version={row.original.version}
      />
    ),
    meta: { kind: "title", weight: "regular" },
  },
  {
    id: "status",
    header: () => <Trans>Status</Trans>,
    cell: ({ row }) => <ReleaseStatus status={row.original.status} />,
    meta: { area: "aside", width: 104 },
  },
  {
    id: "failureRate",
    header: () => <Trans>Failed</Trans>,
    cell: ({ row }) => <FailureRate value={getRate(row.original.current, "failureRate")} />,
    meta: { kind: "number", tone: "default", width: 72 },
  },
  {
    id: "errorsPerK",
    header: () => <Trans>Errors / 1k</Trans>,
    cell: ({ row }) => {
      const errorsPerK = getRate(row.original.current, "errorsPerK");

      return errorsPerK === null ? <EmptyValue /> : formatErrorsPerK(errorsPerK, i18n);
    },
    meta: { kind: "number", priority: "low", width: 88 },
  },
  {
    id: "newIssues",
    header: () => <Trans>New errors</Trans>,
    cell: ({ row }) => formatNumber(row.original.current.newIssues, i18n),
    meta: { kind: "number", priority: "low", width: 96 },
  },
  {
    id: "p95",
    header: "p95",
    cell: ({ row }) =>
      row.original.current.p95Ms === null ? (
        <EmptyValue />
      ) : (
        formatDuration(row.original.current.p95Ms, i18n)
      ),
    meta: { kind: "number", priority: "low", tone: "default", width: 72 },
  },
];
