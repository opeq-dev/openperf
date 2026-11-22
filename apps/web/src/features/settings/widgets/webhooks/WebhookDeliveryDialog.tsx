import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Code, Dialog, type DialogHandle, Section } from "@openperf/deft";

import { CopyButton } from "@/components/copy-value";
import { Timestamp } from "@/components/timestamp";
import type { WebhookDelivery } from "@/libs/api";
import { formatDuration } from "@/libs/format";

interface WebhookDeliveryDialogProps {
  handle: DialogHandle<WebhookDelivery>;
}

export const WebhookDeliveryDialog = ({ handle }: WebhookDeliveryDialogProps) => {
  const { t, i18n } = useLingui();

  return (
    <Dialog.Root handle={handle}>
      {({ payload }) => {
        if (!payload) {
          return null;
        }

        const json = JSON.stringify(payload.payload, null, 2);

        return (
          <Dialog.Content size="lg">
            <Dialog.Header>
              <Dialog.Title>{payload.eventType}</Dialog.Title>
              <Dialog.Description>
                <Timestamp date={payload.createdAt} />
                {payload.durationMs !== null && ` · ${formatDuration(payload.durationMs, i18n)}`}
              </Dialog.Description>
            </Dialog.Header>
            <Dialog.Body className="flex flex-col gap-6">
              {payload.error && (
                <Section.Root>
                  <Section.Header>
                    <Section.Title>{t`Error`}</Section.Title>
                  </Section.Header>
                  <p className="text-body-sm wrap-anywhere text-danger">{payload.error}</p>
                </Section.Root>
              )}
              {payload.responseBody !== null && (
                <Section.Root>
                  <Section.Header>
                    <Section.Title>
                      {payload.responseStatus === null
                        ? t`Response`
                        : t`Response · HTTP ${payload.responseStatus}`}
                    </Section.Title>
                  </Section.Header>
                  <Code.Root className="max-h-60" code={payload.responseBody} lineNumbers={false} />
                </Section.Root>
              )}
              <Section.Root>
                <Section.Header>
                  <Section.Title>{t`Payload`}</Section.Title>
                  <Section.Actions>
                    <CopyButton value={json} />
                  </Section.Actions>
                </Section.Header>
                <Code.Root className="max-h-80" code={json} language="json" lineNumbers={false} />
              </Section.Root>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.Close render={<Button.Root variant="primary" />}>
                <Trans>Done</Trans>
              </Dialog.Close>
            </Dialog.Footer>
          </Dialog.Content>
        );
      }}
    </Dialog.Root>
  );
};
