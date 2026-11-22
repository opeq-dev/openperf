import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, type DialogHandle, toastManager } from "@openperf/deft";
import { IconExternalLink } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { integrationFindAllOptions } from "@/libs/api";

import { alertProviders } from "../../constants";
import { type DeepLinkConnectPayload } from "../../types";

interface DeepLinkConnectBodyProps {
  handle: DialogHandle<DeepLinkConnectPayload>;
  payload: DeepLinkConnectPayload;
}

const DeepLinkConnectBody = ({ handle, payload }: DeepLinkConnectBodyProps) => {
  const { t, i18n } = useLingui();
  const integrations = useQuery({ ...integrationFindAllOptions(), refetchInterval: 3000 });

  const connected = integrations.data?.find(
    (integration) =>
      integration.provider === payload.provider &&
      payload.known.get(integration.id) !== integration.connectedAt,
  );

  const providerInfo = alertProviders.find((item) => item.id === payload.provider);
  const label = providerInfo ? i18n._(providerInfo.label) : payload.provider;

  useEffect(() => {
    if (connected) {
      toastManager.add({
        id: `integration-connected:${connected.id}`,
        title: t`${connected.name} connected`,
        description: t`Pick it as a channel when you create an alert.`,
      });
      handle.close();
    }
  }, [connected, handle, t]);

  return (
    <>
      <Dialog.Header>
        <Dialog.Title>
          <Trans>Connect a {label} chat</Trans>
        </Dialog.Title>
        <Dialog.Description>
          <Trans>
            Open the link, pick the chat that should get alerts and add the bot. This window closes
            once the chat is connected.
          </Trans>
        </Dialog.Description>
      </Dialog.Header>
      <Dialog.Footer>
        <Dialog.Close render={<Button.Root />}>
          <Trans>Cancel</Trans>
        </Dialog.Close>
        <Button.Root
          render={
            <a aria-label={t`Open ${label}`} href={payload.url} rel="noreferrer" target="_blank" />
          }
          variant="primary"
        >
          <IconExternalLink />
          <Trans>Open {label}</Trans>
        </Button.Root>
      </Dialog.Footer>
    </>
  );
};

interface DeepLinkConnectDialogProps {
  handle: DialogHandle<DeepLinkConnectPayload>;
}

export const DeepLinkConnectDialog = ({ handle }: DeepLinkConnectDialogProps) => (
  <Dialog.Root handle={handle}>
    {({ payload }) =>
      payload ? (
        <Dialog.Content showClose={false} size="sm">
          <DeepLinkConnectBody handle={handle} payload={payload} />
        </Dialog.Content>
      ) : null
    }
  </Dialog.Root>
);
