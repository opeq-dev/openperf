import { Trans, useLingui } from "@lingui/react/macro";
import { useNavigate } from "@tanstack/react-router";

import { DangerZone, DangerZoneItem } from "@/components/danger-zone";
import type { IntegrationSummary } from "@/libs/api";

import { useIntegrationDisconnect } from "../../hooks";

interface ProviderDangerZoneProps {
  description: string;
  integration: IntegrationSummary;
}

export const ProviderDangerZone = ({ integration, description }: ProviderDangerZoneProps) => {
  const { t } = useLingui();
  const navigate = useNavigate();

  const disconnect = useIntegrationDisconnect({
    successTitle: t`${integration.name} disconnected`,
    successDescription: t`You can connect it again at any time.`,
    errorTitle: t`Could not disconnect ${integration.name}`,
  });

  return (
    <DangerZone>
      <DangerZoneItem
        action={<Trans>Disconnect</Trans>}
        confirm={{
          title: t`Disconnect ${integration.name}?`,
          description,
          confirmLabel: t`Disconnect`,
        }}
        description={description}
        label={t`Disconnect ${integration.name}`}
        onConfirm={(close) =>
          disconnect.mutate(integration.id, {
            onSuccess: () => {
              close();
              void navigate({
                from: "/$organizationSlug",
                to: "/$organizationSlug/settings/organization/integrations",
                replace: true,
              });
            },
          })
        }
        pending={disconnect.isPending}
      />
    </DangerZone>
  );
};
