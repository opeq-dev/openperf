import { Trans } from "@lingui/react/macro";
import { Button, type ButtonProps, type DialogHandle } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";

import { useIntegrationConnect } from "@/features/integrations/hooks";
import { integrationFindAllOptions, type IntegrationProviderInfo } from "@/libs/api";

import type { AlertProviderId, DeepLinkConnectPayload } from "../../types";

interface AddAlertChannelButtonProps {
  deepLink: DialogHandle<DeepLinkConnectPayload>;
  kind: AlertConnectKind;
  provider: AlertProviderId;
  size?: ButtonProps["size"];
}

type AlertConnectKind = NonNullable<IntegrationProviderInfo["connect"]>;

export const AddAlertChannelButton = ({
  provider,
  kind,
  deepLink,
  size,
}: AddAlertChannelButtonProps) => {
  const queryClient = useQueryClient();
  const connect = useIntegrationConnect();

  return (
    <Button.Root
      loading={connect.isPending}
      onClick={() =>
        connect.mutate(provider, {
          onSuccess: (data) => {
            if (kind !== "deep-link") {
              window.location.assign(data.url);
              return;
            }

            void queryClient.query(integrationFindAllOptions()).then((known) =>
              deepLink.openWithPayload({
                provider,
                url: data.url,
                known: new Map(
                  known.map((integration) => [integration.id, integration.connectedAt]),
                ),
              }),
            );
          },
        })
      }
      size={size}
    >
      <IconPlus />
      <Trans>Add channel</Trans>
    </Button.Root>
  );
};
