import { useLingui } from "@lingui/react/macro";
import { Callout, Dot } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";

import { SettingsPage } from "@/features/settings/components";
import { auditLogFindEventOptions } from "@/libs/api";
import { formatClockTime } from "@/libs/format";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { auditOutcomeLabels } from "../constants";
import { AuditEventRawSection, AuditEventSection } from "../widgets";

export const SettingsAuditEventPage = () => {
  const { t, i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const { eventId } = useParams({
    from: "/$organizationSlug/settings/organization/audit/$eventId",
  });
  const { data: event } = useSuspenseQuery(auditLogFindEventOptions({ path: { id: eventId } }));
  const failed = event.outcome === "failure";

  return (
    <SettingsPage
      description={
        <span className="inline-flex flex-wrap items-center gap-x-1.5">
          <Dot.Root className="font-normal" tone={failed ? "error" : "success"}>
            {i18n._(auditOutcomeLabels[event.outcome])}
          </Dot.Root>
          <span aria-hidden={true}>·</span>
          <span className="tabular-nums">
            {formatClockTime({
              ...dateTime,
              date: true,
              locale: i18n.locale,
              value: event.occurredAt,
            })}
          </span>
        </span>
      }
      parent={{ label: t`Audit log`, to: "/$organizationSlug/settings/organization/audit" }}
      title={event.action}
    >
      {failed && event.errorCode && (
        <Callout.Root tone="danger">
          <Callout.Title className="font-mono">{event.errorCode}</Callout.Title>
        </Callout.Root>
      )}
      <AuditEventSection event={event} />
      <AuditEventRawSection event={event} />
    </SettingsPage>
  );
};
