import { useLingui } from "@lingui/react/macro";
import { List } from "@openperf/deft";
import { IconBellRinging } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import type { AlertRule } from "@/libs/api";

import { AlertRuleListStatus } from "../../components";
import { formatAlertCondition, getAlertRuleStatus } from "../../libs";

interface AlertRuleListItemProps {
  control?: ReactNode;
  rule: AlertRule;
}

export const AlertRuleListItem = ({ rule, control }: AlertRuleListItemProps) => {
  const { i18n } = useLingui();
  const link = (
    <Link
      from="/$organizationSlug"
      params={{ ruleId: rule.id }}
      to="/$organizationSlug/settings/organization/alerts/$ruleId"
    />
  );

  return (
    <List.Item render={control ? undefined : link}>
      <List.Icon variant="tile">
        <IconBellRinging />
      </List.Icon>
      <List.Header>
        <List.Label render={control ? link : undefined}>{rule.name}</List.Label>
        <List.Description>
          {rule.projectName} · {formatAlertCondition({ condition: rule, i18n })}
        </List.Description>
      </List.Header>
      {control ? (
        <List.Control>{control}</List.Control>
      ) : (
        <>
          <span className="flex w-24 shrink-0">
            <AlertRuleListStatus status={getAlertRuleStatus({ rule })} />
          </span>
          <List.Chevron />
        </>
      )}
    </List.Item>
  );
};
