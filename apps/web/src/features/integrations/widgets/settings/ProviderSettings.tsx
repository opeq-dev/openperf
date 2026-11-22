import { useLingui } from "@lingui/react/macro";
import { Empty, List, Section } from "@openperf/deft";
import { Fragment, type ReactNode } from "react";

import { useOrganizationRole } from "@/features/organizations/hooks";
import type { IntegrationProvider, IntegrationSummary } from "@/libs/api";

import { ConnectProviderButton } from "../../components";
import { useProviderIntegrations } from "../../hooks";
import { ProviderDangerZone } from "./ProviderDangerZone";
import { ProviderOverviewSection } from "./ProviderOverviewSection";

interface ProviderSettingsProps<P extends IntegrationProvider> {
  children: (integration: { provider: P } & IntegrationSummary) => ReactNode;
  disconnectDescription: string;
  emptyDescription: string;
  emptyTitle: string;
  provider: P;
  title: string;
}

export const ProviderSettings = <P extends IntegrationProvider>({
  provider,
  title,
  emptyTitle,
  emptyDescription,
  disconnectDescription,
  children,
}: ProviderSettingsProps<P>) => {
  const { t } = useLingui();
  const role = useOrganizationRole();
  const integrations = useProviderIntegrations(provider);

  if (integrations.items.length === 0) {
    return (
      <Section.Root>
        <Section.Header>
          <Section.Title>{title}</Section.Title>
          {role.canManage && integrations.connect && (
            <Section.Actions>
              <ConnectProviderButton provider={provider} />
            </Section.Actions>
          )}
        </Section.Header>
        <List.Root>
          <List.Empty>
            <Empty.Title>{emptyTitle}</Empty.Title>
            <Empty.Description>
              {integrations.connect ? emptyDescription : t`Not configured on this server.`}
            </Empty.Description>
          </List.Empty>
        </List.Root>
      </Section.Root>
    );
  }

  return integrations.items.map((integration) => (
    <Fragment key={integration.id}>
      <ProviderOverviewSection accountLabel={title} integration={integration} />
      {children(integration)}
      {role.canManage && (
        <ProviderDangerZone description={disconnectDescription} integration={integration} />
      )}
    </Fragment>
  ));
};
