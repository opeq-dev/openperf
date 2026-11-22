import { useLingui } from "@lingui/react/macro";
import { Empty, List, Section, Switch } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";

import { alertRuleFindAllOptions } from "@/libs/api";
import { sessionQueryOptions } from "@/libs/auth";

import { useAlertEmailUpdate, useAlertRuleSubscription } from "../../hooks";
import { AlertRuleListItem } from "../rule-list";

export const AlertEmailSection = () => {
  const { t } = useLingui();
  const session = useSuspenseQuery(sessionQueryOptions());
  const rules = useSuspenseQuery(alertRuleFindAllOptions());
  const update = useAlertEmailUpdate();
  const subscription = useAlertRuleSubscription();
  const enabled = session.data?.user.alertEmailEnabled ?? true;

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Alert emails`}</Section.Title>
        <Section.Actions>
          <Switch.Root
            aria-label={t`Send alert emails`}
            checked={enabled}
            disabled={update.isPending}
            onCheckedChange={(checked) => update.mutate(checked)}
          />
        </Section.Actions>
      </Section.Header>
      <List.Root>
        {rules.data.length === 0 ? (
          <List.Empty>
            <Empty.Title>{t`No alerts yet`}</Empty.Title>
            <Empty.Description>
              {t`This organization's alerts show up here once an owner or admin creates them.`}
            </Empty.Description>
          </List.Empty>
        ) : (
          rules.data.map((rule) => (
            <AlertRuleListItem
              control={
                <Switch.Root
                  aria-label={t`Email me about ${rule.name}`}
                  checked={enabled && rule.subscribed}
                  disabled={
                    !enabled ||
                    (subscription.isPending && subscription.variables.ruleId === rule.id)
                  }
                  onCheckedChange={(subscribed) =>
                    subscription.mutate({ ruleId: rule.id, subscribed })
                  }
                />
              }
              key={rule.id}
              rule={rule}
            />
          ))
        )}
      </List.Root>
    </Section.Root>
  );
};
