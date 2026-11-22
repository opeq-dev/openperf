import { useLingui } from "@lingui/react/macro";
import { Dot, List } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import type { AuditEvent } from "@/libs/api";
import { formatClockTime } from "@/libs/format";
import { cn } from "@/libs/tailwind";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import {
  auditActionCategories,
  auditCategoryIcons,
  auditOutcomeLabels,
  auditSourceLabels,
} from "../../constants";

interface AuditEventListItemProps {
  event: AuditEvent;
}

export const AuditEventListItem = ({ event }: AuditEventListItemProps) => {
  const { i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const CategoryIcon = auditCategoryIcons[auditActionCategories[event.action]];
  const failed = event.outcome === "failure";

  return (
    <List.Item
      render={
        <Link
          from="/$organizationSlug"
          params={{ eventId: event.id }}
          to="/$organizationSlug/settings/organization/audit/$eventId"
        />
      }
    >
      <span className="relative flex shrink-0">
        <List.Icon variant="tile">
          <CategoryIcon />
        </List.Icon>
        <Dot.Root
          aria-label={i18n._(auditOutcomeLabels[event.outcome])}
          className={cn("absolute -right-0.5 -bottom-0.5 rounded-full ring-2", "ring-(--bg-inset)")}
          tone={failed ? "error" : "success"}
        />
      </span>
      <List.Header>
        <List.Label>{event.action}</List.Label>
        <List.Description>
          {`${i18n._(auditSourceLabels[event.source])} · ${event.actor.label || event.actor.id}`}
        </List.Description>
      </List.Header>
      <span className="shrink-0 text-muted tabular-nums">
        {formatClockTime({ ...dateTime, date: true, locale: i18n.locale, value: event.occurredAt })}
      </span>
      <List.Chevron />
    </List.Item>
  );
};
