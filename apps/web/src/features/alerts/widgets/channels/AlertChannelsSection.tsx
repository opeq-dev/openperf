import { useLingui } from "@lingui/react/macro";
import {
  Dialog,
  DialogConfirm,
  type DialogConfirmPayload,
  Empty,
  List,
  Section,
} from "@openperf/deft";
import { useState } from "react";

import { useIntegrationDisconnect, useProviderIntegrations } from "@/features/integrations/hooks";
import { useOrganizationRole } from "@/features/organizations/hooks";
import { formatNumber } from "@/libs/format";

import type { AlertProviderId, DeepLinkConnectPayload } from "../../types";
import { AddAlertChannelButton } from "./AddAlertChannelButton";
import { AlertChannelListItem } from "./AlertChannelListItem";
import { DeepLinkConnectDialog } from "./DeepLinkConnectDialog";

interface AlertChannelsSectionProps {
  provider: AlertProviderId;
}

export const AlertChannelsSection = ({ provider }: AlertChannelsSectionProps) => {
  const { i18n, t } = useLingui();
  const role = useOrganizationRole();
  const channels = useProviderIntegrations(provider);
  const disconnect = useIntegrationDisconnect({
    successTitle: t`Channel disconnected`,
    successDescription: t`Alerts no longer post to this channel.`,
    errorTitle: t`Could not disconnect the channel`,
  });
  const [handle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());
  const [deepLink] = useState(() => Dialog.createHandle<DeepLinkConnectPayload>());

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Channels`}</Section.Title>
        {channels.items.length > 0 && (
          <Section.Meta>{formatNumber(channels.items.length, i18n)}</Section.Meta>
        )}
        {role.canManage && channels.connect && (
          <Section.Actions>
            <AddAlertChannelButton
              deepLink={deepLink}
              kind={channels.connect}
              provider={provider}
            />
          </Section.Actions>
        )}
      </Section.Header>
      {channels.items.length === 0 ? (
        <List.Root>
          <List.Empty>
            <Empty.Title>{t`No channels connected`}</Empty.Title>
            <Empty.Description>
              {channels.connect
                ? t`Add a channel to send alerts there.`
                : t`Not configured on this server.`}
            </Empty.Description>
          </List.Empty>
        </List.Root>
      ) : (
        <List.Root>
          {channels.items.map((channel) => (
            <AlertChannelListItem
              canManage={role.canManage}
              channel={channel}
              disconnect={{
                handle,
                onConfirm: (id) => disconnect.mutate(id, { onSuccess: () => handle.close() }),
              }}
              key={channel.id}
            />
          ))}
        </List.Root>
      )}
      <DialogConfirm handle={handle} pending={disconnect.isPending} />
      <DeepLinkConnectDialog handle={deepLink} />
    </Section.Root>
  );
};
