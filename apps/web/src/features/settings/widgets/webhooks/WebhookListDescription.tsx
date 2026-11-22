import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { webhookEventTypes } from "@openperf/shared";

import type { Webhook } from "@/libs/api";
import { formatNumber } from "@/libs/format";

import { isWebhookAutoDisabled } from "../../libs";

interface WebhookListDescriptionProps {
  webhook: Webhook;
}

export const WebhookListDescription = ({ webhook }: WebhookListDescriptionProps) => {
  const { t, i18n } = useLingui();

  if (isWebhookAutoDisabled(webhook)) {
    return t`Disabled after repeated failed deliveries`;
  }

  if (webhook.events.length === webhookEventTypes.length) {
    return t`All events`;
  }

  return (
    <Trans>
      {formatNumber(webhook.events.length, i18n)} of{" "}
      <Plural one="# event" other="# events" value={webhookEventTypes.length} />
    </Trans>
  );
};
