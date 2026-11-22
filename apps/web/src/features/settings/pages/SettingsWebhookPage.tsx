import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { webhookEventTypes } from "@openperf/shared";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";

import { webhookFindOneOptions } from "@/libs/api";
import { formatNumber } from "@/libs/format";

import { SettingsPage } from "../components";
import {
  WebhookActions,
  WebhookDangerZone,
  WebhookDeliveriesSection,
  WebhookEventsSection,
  WebhookGeneralSection,
} from "../widgets";

export const SettingsWebhookPage = () => {
  const { i18n, t } = useLingui();
  const params = useParams({
    from: "/$organizationSlug/settings/organization/api/webhooks/$webhookId",
  });
  const webhook = useSuspenseQuery(webhookFindOneOptions({ path: { id: params.webhookId } }));

  return (
    <SettingsPage
      actions={<WebhookActions webhook={webhook.data} />}
      description={
        <>
          {webhook.data.enabled ? t`Enabled` : t`Disabled`}
          {" · "}
          <Trans>
            {formatNumber(webhook.data.events.length, i18n)} of{" "}
            <Plural one="# event" other="# events" value={webhookEventTypes.length} />
          </Trans>
        </>
      }
      parent={{ label: t`API`, to: "/$organizationSlug/settings/organization/api" }}
      title={URL.canParse(webhook.data.url) ? new URL(webhook.data.url).host : webhook.data.url}
    >
      <WebhookGeneralSection webhook={webhook.data} />
      <WebhookEventsSection webhook={webhook.data} />
      <WebhookDeliveriesSection webhookId={webhook.data.id} />
      <WebhookDangerZone webhook={webhook.data} />
    </SettingsPage>
  );
};
