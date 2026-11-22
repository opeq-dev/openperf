import { Trans, useLingui } from "@lingui/react/macro";
import { Dot, Empty, List, Section } from "@openperf/deft";
import { IconWebhook } from "@tabler/icons-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { webhookFindAllOptions } from "@/libs/api";
import { formatNumber } from "@/libs/format";

import { isWebhookAutoDisabled } from "../../libs";
import { CreateWebhookDialog } from "./CreateWebhookDialog";
import { WebhookListDescription } from "./WebhookListDescription";

export const WebhooksSection = () => {
  const { t, i18n } = useLingui();
  const webhooks = useSuspenseQuery(webhookFindAllOptions());

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Webhooks`}</Section.Title>
        {webhooks.data.length > 0 && (
          <Section.Meta>{formatNumber(webhooks.data.length, i18n)}</Section.Meta>
        )}
        <Section.Actions>
          <CreateWebhookDialog />
        </Section.Actions>
      </Section.Header>
      <List.Root>
        {webhooks.data.length === 0 ? (
          <List.Empty>
            <Empty.Title>
              <Trans>No webhooks yet</Trans>
            </Empty.Title>
            <Empty.Description>
              <Trans>Add an endpoint to get errors, releases and alerts as HTTP requests.</Trans>
            </Empty.Description>
          </List.Empty>
        ) : (
          webhooks.data.map((webhook) => (
            <List.Item
              key={webhook.id}
              render={
                <Link
                  from="/$organizationSlug"
                  params={{ webhookId: webhook.id }}
                  to="/$organizationSlug/settings/organization/api/webhooks/$webhookId"
                />
              }
            >
              <List.Icon variant="tile">
                <IconWebhook />
              </List.Icon>
              <List.Header>
                <List.Label>{webhook.url}</List.Label>
                <List.Description>
                  <WebhookListDescription webhook={webhook} />
                </List.Description>
              </List.Header>
              <span className="flex w-24 shrink-0">
                {webhook.enabled ? (
                  <Dot.Root tone="success">{t`Enabled`}</Dot.Root>
                ) : (
                  <Dot.Root tone={isWebhookAutoDisabled(webhook) ? "error" : "debug"}>
                    {t`Disabled`}
                  </Dot.Root>
                )}
              </span>
              <List.Chevron />
            </List.Item>
          ))
        )}
      </List.Root>
    </Section.Root>
  );
};
