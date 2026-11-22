import { useLingui } from "@lingui/react/macro";
import { List, Section, toastManager } from "@openperf/deft";

import { CopyValue } from "@/components/copy-value";
import { InlineTextField } from "@/components/inline-text-field";
import { getErrorMessage, type WebhookDetail } from "@/libs/api";

import { useWebhookUpdate } from "../../hooks";

interface WebhookGeneralSectionProps {
  webhook: WebhookDetail;
}

export const WebhookGeneralSection = ({ webhook }: WebhookGeneralSectionProps) => {
  const { t, i18n } = useLingui();
  const update = useWebhookUpdate(webhook.id, "inline");

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`General`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field htmlFor="webhook-url" label={t`Endpoint URL`}>
          <InlineTextField
            getErrorMessage={(error) => getErrorMessage(error, i18n)}
            id="webhook-url"
            onCommit={(url) =>
              update.mutateAsync(
                { url },
                {
                  onSuccess: (saved) =>
                    toastManager.add({
                      id: `webhook-saved:${webhook.id}`,
                      title: t`Webhook saved`,
                      description: saved.url,
                    }),
                },
              )
            }
            validate={(url) => (/^https:\/\/.+/u.test(url) ? undefined : t`Enter an HTTPS URL`)}
            value={webhook.url}
            variant="field"
          />
        </List.Field>
        <List.Field label={t`Signing secret`}>
          <CopyValue label={t`Signing secret`} value={webhook.secret} variant="field" />
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
