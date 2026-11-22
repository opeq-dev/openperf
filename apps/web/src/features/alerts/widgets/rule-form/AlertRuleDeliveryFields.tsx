import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Empty, List, Section, Switch } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { integrationFindAllOptions } from "@/libs/api";

import { AlertChannelIcon } from "../../components";
import type { AlertRuleFormState } from "../../hooks";
import { isAlertProvider } from "../../libs";
import { type AlertIntegration } from "../../types";

interface AlertRuleDeliveryFieldsProps {
  form: AlertRuleFormState;
  readOnly: boolean;
}

export const AlertRuleDeliveryFields = ({ form, readOnly }: AlertRuleDeliveryFieldsProps) => {
  const { t } = useLingui();

  const integrations = useSuspenseQuery({
    ...integrationFindAllOptions(),
    select: (data) =>
      data.filter((integration): integration is AlertIntegration =>
        isAlertProvider(integration.provider),
      ),
  });

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Team chats`}</Section.Title>
        {!readOnly && (
          <Section.Actions>
            <Button.Root
              render={
                <Link
                  from="/$organizationSlug"
                  to="/$organizationSlug/settings/organization/integrations"
                />
              }
            >
              <Trans>Manage chats</Trans>
            </Button.Root>
          </Section.Actions>
        )}
      </Section.Header>
      {integrations.data.length === 0 ? (
        <List.Root>
          <List.Empty>
            <Empty.Title>{t`No chats connected`}</Empty.Title>
            <Empty.Description>
              {t`Connect a chat in the integration settings to post alerts there.`}
            </Empty.Description>
          </List.Empty>
        </List.Root>
      ) : (
        <List.Root>
          {integrations.data.map((channel) => (
            <List.Item key={channel.id}>
              <List.Icon>
                <AlertChannelIcon channel={channel.provider} className="size-4" />
              </List.Icon>
              <List.Header>
                <List.Label htmlFor={`alert-channel-${channel.id}`}>{channel.name}</List.Label>
                {channel.workspace && <List.Description>{channel.workspace}</List.Description>}
              </List.Header>
              <List.Control>
                <Switch.Root
                  checked={form.values.integrationIds.includes(channel.id)}
                  disabled={readOnly}
                  id={`alert-channel-${channel.id}`}
                  onCheckedChange={(checked) =>
                    form.setValue(
                      "integrationIds",
                      checked
                        ? [...form.values.integrationIds, channel.id]
                        : form.values.integrationIds.filter((id) => id !== channel.id),
                    )
                  }
                />
              </List.Control>
            </List.Item>
          ))}
        </List.Root>
      )}
    </Section.Root>
  );
};
