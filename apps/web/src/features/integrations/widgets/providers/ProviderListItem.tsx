import { useLingui } from "@lingui/react/macro";
import { Dot, List } from "@openperf/deft";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/brand-logo";
import { useOrganizationRole } from "@/features/organizations/hooks";
import type { IntegrationConnectKind, IntegrationSummary } from "@/libs/api";
import { cn } from "@/libs/tailwind";

import { ConnectProviderButton } from "../../components";
import { useProviderIntegrations } from "../../hooks";
import type { ProviderInfo } from "../../types";

interface ProviderListItemProps {
  provider: ProviderInfo;
  renderAction?: (connect: IntegrationConnectKind) => ReactNode;
  renderStatus?: (integrations: IntegrationSummary[]) => ReactNode;
}

export const ProviderListItem = ({
  provider,
  renderStatus,
  renderAction,
}: ProviderListItemProps) => {
  const { i18n } = useLingui();
  const role = useOrganizationRole();
  const integrations = useProviderIntegrations(provider.id);
  const connected = integrations.items.length > 0;

  return (
    <List.Item
      className={cn(!connected && !integrations.connect && "opacity-60")}
      render={
        connected ? (
          <Link
            from="/$organizationSlug"
            params={{ integration: provider.id }}
            to="/$organizationSlug/settings/organization/integrations/$integration"
          />
        ) : undefined
      }
    >
      <List.Icon variant="tile">
        <BrandLogo logo={provider.logo} />
      </List.Icon>
      <List.Header>
        <List.Label>{i18n._(provider.label)}</List.Label>
      </List.Header>
      {connected && (
        <>
          {renderStatus ? (
            renderStatus(integrations.items)
          ) : (
            <Dot.Root tone="success">
              {integrations.items.map((integration) => integration.name).join(", ")}
            </Dot.Root>
          )}
          <List.Chevron />
        </>
      )}
      {!connected && role.canManage && integrations.connect && (
        <List.Actions>
          {renderAction ? (
            renderAction(integrations.connect)
          ) : (
            <ConnectProviderButton provider={provider.id} variant="field" />
          )}
        </List.Actions>
      )}
    </List.Item>
  );
};
