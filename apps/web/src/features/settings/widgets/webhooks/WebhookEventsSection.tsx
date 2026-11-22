import { useLingui } from "@lingui/react/macro";
import { List, Section, Switch } from "@openperf/deft";
import { webhookEventTypes } from "@openperf/shared";

import type { Webhook } from "@/libs/api";
import { formatNumber } from "@/libs/format";

import { webhookEventDescriptions } from "../../constants";
import { useWebhookUpdate } from "../../hooks";

interface WebhookEventsSectionProps {
  webhook: Webhook;
}

export const WebhookEventsSection = ({ webhook }: WebhookEventsSectionProps) => {
  const { t, i18n } = useLingui();
  const update = useWebhookUpdate(webhook.id);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Events`}</Section.Title>
        <Section.Meta>
          {t`${formatNumber(webhook.events.length, i18n)} of ${formatNumber(webhookEventTypes.length, i18n)}`}
        </Section.Meta>
      </Section.Header>
      <List.Root>
        {webhookEventTypes.map((event) => {
          const checked = webhook.events.includes(event);

          return (
            <List.Item key={event}>
              <List.Header>
                <List.Label htmlFor={`webhook-event-${event}`}>{event}</List.Label>
                <List.Description>{i18n._(webhookEventDescriptions[event])}</List.Description>
              </List.Header>
              <List.Control>
                <Switch.Root
                  checked={checked}
                  disabled={checked && webhook.events.length === 1}
                  id={`webhook-event-${event}`}
                  onCheckedChange={(next) =>
                    update.mutate({
                      events: webhookEventTypes.filter((item) =>
                        item === event ? next : webhook.events.includes(item),
                      ),
                    })
                  }
                />
              </List.Control>
            </List.Item>
          );
        })}
      </List.Root>
    </Section.Root>
  );
};
