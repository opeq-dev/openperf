import { Trans } from "@lingui/react/macro";
import { Code, Section } from "@openperf/deft";

import type { AuditEvent } from "@/libs/api";

interface AuditEventRawSectionProps {
  event: AuditEvent;
}

export const AuditEventRawSection = ({ event }: AuditEventRawSectionProps) => {
  const json = JSON.stringify(event, null, 2);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>
          <Trans>Raw event</Trans>
        </Section.Title>
      </Section.Header>
      <Code.Root code={json} language="json" lineNumbers={false} />
    </Section.Root>
  );
};
