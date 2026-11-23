import { Trans, useLingui } from "@lingui/react/macro";
import { Table } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { formatDuration } from "@/libs/format";

import type { BreadcrumbRequest } from "../../libs";

interface BreadcrumbRequestCellProps {
  request: BreadcrumbRequest;
}

export const BreadcrumbRequestCell = ({ request }: BreadcrumbRequestCellProps) => {
  const { i18n } = useLingui();

  return (
    <Table.Cell area="aside" tone="secondary">
      <span className="shrink-0">{request.method}</span>
      <span className="truncate">
        {request.host}
        {request.path}
      </span>
      {request.status !== null && (
        <span className={request.status >= 400 ? "shrink-0 text-danger" : "shrink-0 text-muted"}>
          {request.status}
        </span>
      )}
      {request.durationMs !== null && (
        <span className="shrink-0 text-muted">{formatDuration(request.durationMs, i18n)}</span>
      )}
      {request.traceId && (
        <Link
          className="shrink-0"
          from="/$organizationSlug"
          params={{ traceId: request.traceId }}
          search={request.spanId ? { span: request.spanId } : {}}
          to="/$organizationSlug/traces/$traceId"
        >
          <Trans>Open trace</Trans>
        </Link>
      )}
    </Table.Cell>
  );
};
