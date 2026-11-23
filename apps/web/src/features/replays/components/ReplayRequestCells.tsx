import { useLingui } from "@lingui/react/macro";
import { Table } from "@openperf/deft";
import { IconArrowsUpDown } from "@tabler/icons-react";

import type { BreadcrumbRequest } from "@/features/errors/libs";
import { formatDuration } from "@/libs/format";
import { cn } from "@/libs/tailwind";

import { ReplayTraceLink } from "./ReplayTraceLink";

interface ReplayRequestCellsProps {
  failed: boolean;
  request: BreadcrumbRequest;
}

export const ReplayRequestCells = ({ failed, request }: ReplayRequestCellsProps) => {
  const { i18n, t } = useLingui();

  return (
    <>
      <Table.Cell area="title" weight="medium">
        <IconArrowsUpDown className={failed ? "text-danger" : "text-icon"} />
        <span className="shrink-0">{request.method}</span>
        <span className="truncate font-normal text-secondary">{request.path}</span>
        <span className="truncate font-normal text-muted">{request.host}</span>
      </Table.Cell>
      <Table.Cell area="aside" tone="muted">
        <span className={cn("shrink-0", failed && "text-danger")}>
          {request.status ?? (failed ? t`Failed` : t`Canceled`)}
        </span>
        {request.durationMs !== null && (
          <span className="shrink-0">{formatDuration(request.durationMs, i18n)}</span>
        )}
        {request.traceId && <ReplayTraceLink spanId={request.spanId} traceId={request.traceId} />}
      </Table.Cell>
    </>
  );
};
