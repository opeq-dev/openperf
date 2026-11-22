import { Trans } from "@lingui/react/macro";
import { Section } from "@openperf/deft";

import { Timestamp } from "@/components/timestamp";
import type { IntegrationSummary } from "@/libs/api";

interface ProviderOverviewSectionProps {
  accountLabel: string;
  integration: IntegrationSummary;
}

export const ProviderOverviewSection = ({
  integration,
  accountLabel,
}: ProviderOverviewSectionProps) => (
  <Section.Root>
    <Section.Header>
      <Section.Title>{integration.name}</Section.Title>
      <Section.Meta>
        {accountLabel}
        {" · "}
        {integration.connectedBy ? (
          <Trans>
            Connected by {integration.connectedBy.name}{" "}
            <Timestamp date={integration.connectedAt} display="date" />
          </Trans>
        ) : (
          <Trans>
            Connected <Timestamp date={integration.connectedAt} display="date" />
          </Trans>
        )}
      </Section.Meta>
    </Section.Header>
  </Section.Root>
);
