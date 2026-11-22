import { Plural, Trans, useLingui } from "@lingui/react/macro";
import {
  Button,
  Dialog,
  type DialogConfirmPayload,
  type DialogHandle,
  Dot,
  List,
  Menu,
} from "@openperf/deft";
import { IconDots, IconSend, IconUnlink } from "@tabler/icons-react";

import { Timestamp } from "@/components/timestamp";

import { AlertChannelIcon, ErrorTooltip } from "../../components";
import { useAlertIntegrationSendTest } from "../../hooks";
import type { AlertIntegration } from "../../types";

interface AlertChannelListItemProps {
  canManage: boolean;
  channel: AlertIntegration;
  disconnect: { handle: DialogHandle<DialogConfirmPayload>; onConfirm: (id: string) => void };
}

export const AlertChannelListItem = ({
  channel,
  canManage,
  disconnect,
}: AlertChannelListItemProps) => {
  const { t } = useLingui();
  const sendTest = useAlertIntegrationSendTest();

  return (
    <List.Item>
      <List.Icon variant="tile">
        <AlertChannelIcon channel={channel.provider} />
      </List.Icon>
      <List.Header>
        <List.Label>{channel.name}</List.Label>
        <List.Description>
          {channel.workspace && `${channel.workspace} · `}
          <Plural one="Used by # alert" other="Used by # alerts" value={channel.ruleCount} />
          {channel.lastDeliveredAt && (
            <>
              {" · "}
              <Trans>
                Last message <Timestamp date={channel.lastDeliveredAt} display="relative" />
              </Trans>
            </>
          )}
        </List.Description>
      </List.Header>
      <List.Actions>
        <span className="flex w-24">
          <ErrorTooltip error={channel.lastError}>
            {channel.status === "error" ? (
              <Dot.Root tone="error">{t`Error`}</Dot.Root>
            ) : (
              <Dot.Root tone="success">{t`Active`}</Dot.Root>
            )}
          </ErrorTooltip>
        </span>
        {canManage && (
          <Menu.Root modal={false}>
            <Menu.Trigger
              render={
                <Button.Root
                  aria-label={t`Channel actions`}
                  shape="square"
                  size="sm"
                  variant="ghost"
                />
              }
            >
              <IconDots />
            </Menu.Trigger>
            <Menu.Content align="end">
              <Menu.Item disabled={sendTest.isPending} onClick={() => sendTest.mutate(channel.id)}>
                <IconSend />
                <Trans>Send test</Trans>
              </Menu.Item>
              <Menu.Separator />
              <Menu.Item
                render={
                  <Dialog.Trigger
                    handle={disconnect.handle}
                    nativeButton={false}
                    payload={{
                      title: t`Disconnect ${channel.name}?`,
                      description: t`Alerts stop posting to this chat, and it's removed from every alert.`,
                      confirmLabel: t`Disconnect`,
                      confirmVariant: "danger",
                      onConfirm: () => disconnect.onConfirm(channel.id),
                    }}
                  />
                }
                tone="danger"
              >
                <IconUnlink />
                <Trans>Disconnect</Trans>
              </Menu.Item>
            </Menu.Content>
          </Menu.Root>
        )}
      </List.Actions>
    </List.Item>
  );
};
