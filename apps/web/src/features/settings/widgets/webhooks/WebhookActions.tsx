import { Trans, useLingui } from "@lingui/react/macro";
import { Button, toastManager } from "@openperf/deft";
import { IconBook, IconPlayerPause, IconPlayerPlay, IconSend } from "@tabler/icons-react";

import type { Webhook } from "@/libs/api";

import { useWebhookSendTest, useWebhookUpdate } from "../../hooks";

interface WebhookActionsProps {
  webhook: Webhook;
}

export const WebhookActions = ({ webhook }: WebhookActionsProps) => {
  const { t } = useLingui();
  const update = useWebhookUpdate(webhook.id);
  const sendTest = useWebhookSendTest();

  return (
    <>
      <Button.Root
        render={
          <a
            aria-label={t`Open the webhook docs`}
            href="https://openperf.app/docs/respond/webhooks"
            rel="noreferrer"
            target="_blank"
          />
        }
      >
        <IconBook />
        <Trans>Docs</Trans>
      </Button.Root>
      <Button.Root
        loading={update.isPending}
        onClick={() =>
          update.mutate(
            { enabled: !webhook.enabled },
            {
              onSuccess: (saved) =>
                toastManager.add({
                  id: `webhook-state:${webhook.id}`,
                  ...(saved.enabled
                    ? { title: t`Webhook enabled`, description: t`The endpoint gets events again.` }
                    : {
                        title: t`Webhook disabled`,
                        description: t`The endpoint stops getting events.`,
                      }),
                }),
            },
          )
        }
      >
        {webhook.enabled ? <IconPlayerPause /> : <IconPlayerPlay />}
        {webhook.enabled ? <Trans>Disable</Trans> : <Trans>Enable</Trans>}
      </Button.Root>
      <Button.Root loading={sendTest.isPending} onClick={() => sendTest.mutate(webhook.id)}>
        <IconSend />
        <Trans>Send test</Trans>
      </Button.Root>
    </>
  );
};
