import { Trans } from "@lingui/react/macro";
import { Table } from "@openperf/deft";
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconServer2,
  IconTerminal2,
  type TablerIcon,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { ProjectAvatar } from "@/components/project-avatar";
import { useOrganization } from "@/providers/organization-provider";

import { formatTimecode, type ReplayEntry } from "../libs";
import { ReplayRequestCells } from "./ReplayRequestCells";
import { ReplayTraceLink } from "./ReplayTraceLink";

interface ReplayTimelineRowProps {
  current: boolean;
  entry: ReplayEntry;
  onSelect: (offsetMs: number) => void;
  projectId: string;
}

const LEVEL_ICONS: Record<string, { className: string; icon: TablerIcon }> = {
  error: { className: "text-danger", icon: IconAlertCircle },
  fatal: { className: "text-danger", icon: IconAlertCircle },
  warn: { className: "text-warning", icon: IconAlertTriangle },
};

export const ReplayTimelineRow = ({
  current,
  entry,
  onSelect,
  projectId,
}: ReplayTimelineRowProps) => {
  const { projects } = useOrganization();
  const project = projects.find((item) => {
    return entry.kind === "log"
      ? item.id === entry.log.projectId
      : entry.kind === "error" && item.id === entry.error.projectId && item.id !== projectId;
  });
  const consoleLevel = entry.kind === "mark" ? LEVEL_ICONS[entry.mark.level] : undefined;

  return (
    <Table.Row onClick={() => onSelect(entry.offsetMs)} selected={current}>
      <Table.Cell tone="icon">
        <span className="tabular-nums">{formatTimecode(entry.offsetMs)}</span>
      </Table.Cell>
      {entry.kind === "error" && (
        <Table.Cell area="title" weight="medium">
          <IconAlertCircle className="text-danger" />
          <span className="shrink-0 text-danger">{entry.error.type}</span>
          <span className="truncate font-normal text-muted">{entry.error.message}</span>
        </Table.Cell>
      )}
      {entry.kind === "log" && (
        <Table.Cell area="title" tone="secondary">
          <IconServer2 className={LEVEL_ICONS[entry.log.severity]?.className ?? "text-icon"} />
          <span className="truncate">{entry.log.body}</span>
        </Table.Cell>
      )}
      {entry.kind === "mark" && entry.mark.request && (
        <ReplayRequestCells failed={entry.mark.level === "error"} request={entry.mark.request} />
      )}
      {entry.kind === "mark" && entry.mark.kind === "console" && (
        <Table.Cell area="title" tone="secondary">
          {consoleLevel ? (
            <consoleLevel.icon className={consoleLevel.className} />
          ) : (
            <IconTerminal2 className="text-icon" />
          )}
          <span className="truncate">{entry.mark.label}</span>
        </Table.Cell>
      )}
      {entry.kind !== "mark" && (
        <Table.Cell area="aside" tone="secondary">
          {project && (
            <>
              <ProjectAvatar project={project} />
              <span className="truncate">{project.name}</span>
            </>
          )}
          {entry.kind === "error" && entry.error.groupId && (
            <Link
              className="shrink-0"
              from="/$organizationSlug"
              onClick={(event) => event.stopPropagation()}
              params={{ id: entry.error.groupId }}
              to="/$organizationSlug/errors/$id"
            >
              <Trans>Open issue</Trans>
            </Link>
          )}
          {entry.kind === "log" && entry.log.traceId && (
            <ReplayTraceLink spanId={entry.log.spanId} traceId={entry.log.traceId} />
          )}
        </Table.Cell>
      )}
    </Table.Row>
  );
};
