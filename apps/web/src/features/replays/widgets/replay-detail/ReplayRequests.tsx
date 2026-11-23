import { Trans, useLingui } from "@lingui/react/macro";
import { Block, Table } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { formatDuration, formatNumber } from "@/libs/format";

import { formatTimecode, type ReplayMark } from "../../libs";

interface ReplayRequestsProps {
  marks: readonly ReplayMark[];
  onSelect: (offsetMs: number) => void;
}

export const ReplayRequests = ({ marks, onSelect }: ReplayRequestsProps) => {
  const { i18n, t } = useLingui();
  const requests = marks.flatMap((mark) =>
    mark.request ? [{ ...mark, request: mark.request }] : [],
  );

  return requests.length > 0 ? (
    <Block.Root aria-label={t`Requests`}>
      <Block.Header>
        <Block.Title>
          <Trans>Requests</Trans>
        </Block.Title>
        <Block.Meta>{formatNumber(requests.length, i18n)}</Block.Meta>
      </Block.Header>
      <Table.Root columns="minmax(0,1fr) auto auto auto auto" density="compact">
        <Table.Body>
          {requests.map(({ id, level, offsetMs, request }) => (
            <Table.Row key={id} onClick={() => onSelect(offsetMs)}>
              <Table.Cell area="title" weight="medium">
                <span className="shrink-0">{request.method}</span>
                <span className="truncate font-normal text-secondary">{request.path}</span>
                <span className="truncate font-normal text-muted">{request.host}</span>
              </Table.Cell>
              <Table.Cell area="aside">
                {request.traceId && (
                  <Link
                    from="/$organizationSlug"
                    onClick={(event) => event.stopPropagation()}
                    params={{ traceId: request.traceId }}
                    search={request.spanId ? { span: request.spanId } : {}}
                    to="/$organizationSlug/traces/$traceId"
                  >
                    <Trans>Open trace</Trans>
                  </Link>
                )}
              </Table.Cell>
              <Table.Cell numeric={true} tone={level === "error" ? "default" : "muted"}>
                <span className={level === "error" ? "text-danger" : undefined}>
                  {request.status ?? (level === "error" ? t`Failed` : t`Canceled`)}
                </span>
              </Table.Cell>
              <Table.Cell numeric={true} tone="muted">
                {request.durationMs === null ? "" : formatDuration(request.durationMs, i18n)}
              </Table.Cell>
              <Table.Cell numeric={true} tone="icon">
                {formatTimecode(offsetMs)}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Block.Root>
  ) : null;
};
