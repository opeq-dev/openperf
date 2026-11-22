import { Trans, useLingui } from "@lingui/react/macro";
import { KeyValue, Panel, Section } from "@openperf/deft";
import { Link, useParams } from "@tanstack/react-router";

import type { AuditEvent } from "@/libs/api";
import { formatDuration } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";

import { auditSourceLabels } from "../../constants";
import { getAuditTargetLink } from "../../libs";

interface AuditEventSectionProps {
  event: AuditEvent;
}

export const AuditEventSection = ({ event }: AuditEventSectionProps) => {
  const { t, i18n } = useLingui();
  const { projects } = useOrganization();
  const { organizationSlug } = useParams({ from: "/$organizationSlug" });
  const targetLink = getAuditTargetLink({ event, organizationSlug });
  const targetLabel = event.target && (event.target.label || event.target.id);
  const fields = [
    {
      label: t`Actor`,
      value: event.actor.label || event.actor.id,
      hint: event.actor.label ? event.actor.id : null,
    },
    { label: t`App`, value: event.oauthClient?.name, hint: null },
    { label: t`Source`, value: i18n._(auditSourceLabels[event.source]), hint: null },
    {
      label: t`Target`,
      value: targetLink ? <Link {...targetLink}>{targetLabel}</Link> : targetLabel,
      hint: event.target?.type,
    },
    {
      label: t`Project`,
      value:
        event.projectId &&
        (projects.find((project) => project.id === event.projectId)?.name ?? event.projectId),
      hint: null,
    },
    {
      label: t`Duration`,
      value: event.durationMs === null ? null : formatDuration(event.durationMs, i18n),
      hint: null,
    },
    { label: t`IP address`, value: event.ip, hint: null },
    { label: t`User agent`, value: event.userAgent, hint: null },
    { label: t`Request ID`, value: event.requestId, hint: null },
  ].filter((field) => Boolean(field.value));

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>
          <Trans>Event</Trans>
        </Section.Title>
      </Section.Header>
      <Panel.Root>
        <KeyValue.Root className="gap-1.5" keyWidth={128}>
          {fields.map((field) => (
            <KeyValue.Item key={field.label} label={field.label}>
              {field.value}
              {field.hint && (
                <span className="ml-2 font-mono text-body-sm text-subtle">{field.hint}</span>
              )}
            </KeyValue.Item>
          ))}
        </KeyValue.Root>
      </Panel.Root>
    </Section.Root>
  );
};
