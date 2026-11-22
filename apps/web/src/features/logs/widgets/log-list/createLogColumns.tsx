import type { I18n } from "@lingui/core";
import { Trans } from "@lingui/react/macro";
import { type DataTableColumnDef, Dot } from "@openperf/deft";

import { ProjectAvatar } from "@/components/project-avatar";
import { severityLabels, severityTones } from "@/components/severity";
import type { LogEvent, ProjectSummary } from "@/libs/api";
import { formatClockTime } from "@/libs/format";
import type { useDateTimeOptions } from "@/providers/preferences-provider";

interface CreateLogColumnsParams {
  dateTime: ReturnType<typeof useDateTimeOptions>;
  i18n: I18n;
  project: (projectId: string) => ProjectSummary | undefined;
}

export const createLogColumns = ({
  dateTime,
  i18n,
  project,
}: CreateLogColumnsParams): DataTableColumnDef<LogEvent>[] => [
  {
    id: "severity",
    header: () => <Trans>Level</Trans>,
    cell: ({ row }) => (
      <Dot.Root tone={severityTones[row.original.severity]}>
        {i18n._(severityLabels[row.original.severity])}
      </Dot.Root>
    ),
    meta: { width: 56 },
  },
  {
    id: "body",
    header: () => <Trans>Message</Trans>,
    cell: ({ row }) => (
      <span
        className={
          row.getIsExpanded()
            ? "min-w-0 py-1.5 wrap-break-word whitespace-pre-wrap"
            : "min-w-0 truncate"
        }
      >
        {row.original.body}
      </span>
    ),
    meta: { kind: "title", weight: "regular" },
  },
  {
    id: "project",
    header: () => <Trans>Project</Trans>,
    cell: ({ row }) => {
      const summary = project(row.original.projectId);

      return (
        <>
          {summary && <ProjectAvatar project={summary} />}
          <span className="truncate">{summary?.name ?? row.original.serviceName}</span>
        </>
      );
    },
    meta: { priority: "low", tone: "icon", width: 140 },
  },
  {
    id: "timestamp",
    header: () => <Trans>Time</Trans>,
    cell: ({ row }) =>
      formatClockTime({
        ...dateTime,
        date: true,
        locale: i18n.locale,
        value: row.original.timestamp,
      }),
    meta: { align: "end", tone: "icon", width: 140 },
  },
];
