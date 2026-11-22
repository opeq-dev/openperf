import { Trans } from "@lingui/react/macro";
import { Empty, List } from "@openperf/deft";

import type { AuditEvent } from "@/libs/api";

import { AuditEventListItem } from "./AuditEventListItem";

interface AuditLogListProps {
  events: AuditEvent[];
}

export const AuditLogList = ({ events }: AuditLogListProps) => (
  <List.Root>
    {events.length === 0 ? (
      <List.Empty>
        <Empty.Title>
          <Trans>No audit events match these filters</Trans>
        </Empty.Title>
        <Empty.Description>
          <Trans>Widen the time range or clear the filters.</Trans>
        </Empty.Description>
      </List.Empty>
    ) : (
      events.map((event) => <AuditEventListItem event={event} key={event.id} />)
    )}
  </List.Root>
);
