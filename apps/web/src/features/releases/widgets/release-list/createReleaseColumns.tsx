import { Trans } from "@lingui/react/macro";
import type { DataTableColumnDef } from "@openperf/deft";

import { FailureRate } from "@/components/failure-rate";
import { Timestamp } from "@/components/timestamp";
import type { ProjectSummary, Release } from "@/libs/api";

import { ReleaseNewErrors, ReleaseStatus, ReleaseVersion } from "../../components";
import type { ReleaseDeletion } from "../../hooks";
import { getRate } from "../../libs";
import { ReleaseActionsMenu } from "../release-actions";

interface CreateReleaseColumnsParams {
  deletion: ReleaseDeletion;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createReleaseColumns = ({
  deletion,
  project,
}: CreateReleaseColumnsParams): DataTableColumnDef<Release>[] => [
  {
    id: "version",
    header: () => <Trans>Release</Trans>,
    cell: ({ row }) => (
      <ReleaseVersion
        projects={row.original.projects.map(
          (item) => project(item.projectId) ?? { id: item.projectId, name: item.projectId },
        )}
        version={row.original.version}
      />
    ),
    meta: { kind: "title" },
  },
  {
    id: "status",
    header: () => <Trans>Status</Trans>,
    cell: ({ row }) => <ReleaseStatus status={row.original.status} />,
    meta: { width: 104 },
  },
  {
    id: "failureRate",
    header: () => <Trans>Failed</Trans>,
    cell: ({ row }) => <FailureRate value={getRate(row.original.current, "failureRate")} />,
    meta: { kind: "number", priority: "low", tone: "default", width: 80 },
  },
  {
    id: "newIssues",
    header: () => <Trans>New errors</Trans>,
    cell: ({ row }) => <ReleaseNewErrors count={row.original.current.newIssues} />,
    meta: { priority: "low", tone: "muted", width: 128 },
  },
  {
    id: "releasedAt",
    header: () => <Trans>Released</Trans>,
    cell: ({ row }) => (
      <Timestamp date={row.original.releasedAt ?? row.original.createdAt} display="relative" />
    ),
    meta: { area: "meta", kind: "date", width: 104 },
  },
  {
    id: "actions",
    cell: ({ row }) => <ReleaseActionsMenu deletion={deletion} release={row.original} />,
    meta: { kind: "actions", width: 32 },
  },
];
